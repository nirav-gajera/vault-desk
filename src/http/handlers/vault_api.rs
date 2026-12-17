use laravel::auth::Authenticated;
use laravel::crypt;
use laravel::model::create;
use laravel::prelude::*;
use laravel::str::Uuid;
use laravel::validation::Valid;
use serde::{Deserialize, Serialize};
use thiserror::Error;

use crate::models::{User, Vault, VaultEntry, VaultFolder};

#[derive(Debug, Error, laravel::errors::Status)]
#[error("This vault record changed in another tab or device. Reload before saving again.")]
#[status(409)]
pub struct VaultConflict;

#[derive(Debug, Serialize)]
pub struct HeaderResponse {
    id: Uuid,
    format_version: i64,
    kdf_algorithm: String,
    kdf_parameters: String,
    salt: String,
    wrapped_data_key: String,
    record_version: i64,
}

#[derive(Debug, Serialize, Deserialize)]
struct EntryPayload {
    title: String,
    username: String,
    password: String,
    url: String,
    notes: String,
    tags: Vec<String>,
    folder_id: Option<Uuid>,
    favourite: bool,
}

#[derive(Debug, Serialize, Deserialize)]
struct FolderPayload {
    name: String,
    parent_id: Option<Uuid>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct EntryInput {
    #[validate(required, max_length(255))]
    title: String,
    #[validate(max_length(255))]
    username: Option<String>,
    #[validate(max_length(4096))]
    password: Option<String>,
    #[validate(max_length(2048))]
    url: Option<String>,
    #[validate(max_length(20000))]
    notes: Option<String>,
    #[serde(default)]
    tags: Vec<String>,
    folder_id: Option<Uuid>,
    favourite: bool,
    expected_version: Option<i64>,
    original_folder_id: Option<Uuid>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct FolderInput {
    #[validate(required, max_length(255))]
    name: String,
    parent_id: Option<Uuid>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct VersionInput {
    #[validate(required)]
    expected_version: i64,
}

#[derive(Debug, Serialize)]
pub struct EntryResponse {
    id: Uuid,
    title: String,
    username: String,
    password: String,
    url: String,
    notes: String,
    tags: Vec<String>,
    folder_id: Option<Uuid>,
    favourite: bool,
    created_at: laravel::time::Timestamp,
    updated_at: laravel::time::Timestamp,
    deleted_at: Option<laravel::time::Timestamp>,
    original_folder_id: Option<Uuid>,
    record_version: i64,
    readable: bool,
    error: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct FolderResponse {
    id: Uuid,
    name: String,
    parent_id: Option<Uuid>,
    record_version: i64,
    readable: bool,
    error: Option<String>,
}

fn header(vault: Vault) -> HeaderResponse {
    HeaderResponse {
        id: vault.id,
        format_version: vault.format_version,
        kdf_algorithm: vault.kdf_algorithm,
        kdf_parameters: vault.kdf_parameters,
        salt: vault.salt,
        wrapped_data_key: vault.wrapped_data_key,
        record_version: vault.record_version,
    }
}

async fn ensure_vault(user_id: u64) -> laravel::Result<Vault> {
    if let Some(vault) = Vault::query().filter(Vault::user_id.eq(user_id)).first().await? {
        return Ok(vault);
    }
    Ok(create!(Vault {
        user_id,
        format_version: 2,
        kdf_algorithm: "APP_KEY-AES-256-GCM",
        kdf_parameters: "{}",
        salt: "",
        wrapped_data_key: "",
        record_version: 1,
    })
    .await?)
}

fn encrypt<T: Serialize>(payload: &T) -> laravel::Result<String> {
    Ok(crypt::encrypt(payload)?)
}

fn decrypt<T: for<'de> Deserialize<'de>>(ciphertext: &str) -> Option<T> {
    crypt::decrypt(ciphertext).ok()
}

pub async fn get_header(Authenticated(user): Authenticated<User>) -> laravel::Result<Json<Option<HeaderResponse>>> {
    Ok(Json(
        Vault::query()
            .filter(Vault::user_id.eq(user.id))
            .first()
            .await?
            .map(header),
    ))
}

pub async fn entries(Authenticated(user): Authenticated<User>) -> laravel::Result<Json<Vec<EntryResponse>>> {
    let Some(vault) = Vault::query().filter(Vault::user_id.eq(user.id)).first().await? else {
        return Ok(Json(Vec::new()));
    };
    Ok(Json(
        VaultEntry::query()
            .filter(VaultEntry::user_id.eq(user.id))
            .filter(VaultEntry::vault_id.eq(vault.id))
            .get()
            .await?
            .into_iter()
            .map(entry_response)
            .collect(),
    ))
}

pub async fn store_entry(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<EntryInput>,
) -> laravel::Result<Json<EntryResponse>> {
    let vault = ensure_vault(user.id).await?;
    let payload = EntryPayload {
        title: input.title.trim().to_owned(),
        username: input.username.unwrap_or_default(),
        password: input.password.unwrap_or_default(),
        url: input.url.unwrap_or_default(),
        notes: input.notes.unwrap_or_default(),
        tags: input.tags,
        folder_id: input.folder_id,
        favourite: input.favourite,
    };
    let ciphertext = encrypt(&payload)?;
    let entry = create!(VaultEntry {
        vault_id: vault.id,
        user_id: user.id,
        ciphertext: &ciphertext,
        nonce: "server-managed",
        format_version: 2,
        record_version: 1,
        original_folder_id: input.original_folder_id.or(input.folder_id),
    })
    .await?;
    Ok(Json(entry_response(entry)))
}

pub async fn update_entry(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<Uuid>,
    Valid(input): Valid<EntryInput>,
) -> laravel::Result<Json<EntryResponse>> {
    let mut entry = owned_entry(user.id, id).await?;
    if input.expected_version != Some(entry.record_version) {
        return Err(VaultConflict.into());
    }
    let payload = EntryPayload {
        title: input.title.trim().to_owned(),
        username: input.username.unwrap_or_default(),
        password: input.password.unwrap_or_default(),
        url: input.url.unwrap_or_default(),
        notes: input.notes.unwrap_or_default(),
        tags: input.tags,
        folder_id: input.folder_id,
        favourite: input.favourite,
    };
    let ciphertext = encrypt(&payload)?;
    let next_version = entry.record_version + 1;
    entry
        .update()
        .ciphertext(&ciphertext)
        .nonce("server-managed")
        .format_version(2)
        .record_version(next_version)
        .original_folder_id(input.original_folder_id.or(input.folder_id))
        .await?;
    Ok(Json(entry_response(VaultEntry::find_or_fail(id).await?)))
}

pub async fn trash_entry(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<Uuid>,
    Valid(input): Valid<VersionInput>,
) -> laravel::Result<Json<EntryResponse>> {
    let mut entry = owned_entry(user.id, id).await?;
    if input.expected_version != entry.record_version {
        return Err(VaultConflict.into());
    }
    let next_version = entry.record_version + 1;
    entry
        .update()
        .deleted_at(laravel::now())
        .record_version(next_version)
        .await?;
    Ok(Json(entry_response(VaultEntry::find_or_fail(id).await?)))
}

pub async fn restore_entry(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<Uuid>,
    Valid(input): Valid<VersionInput>,
) -> laravel::Result<Json<EntryResponse>> {
    let mut entry = owned_entry(user.id, id).await?;
    if input.expected_version != entry.record_version {
        return Err(VaultConflict.into());
    }
    let next_version = entry.record_version + 1;
    entry
        .update()
        .deleted_at(None::<laravel::time::Timestamp>)
        .record_version(next_version)
        .await?;
    Ok(Json(entry_response(VaultEntry::find_or_fail(id).await?)))
}

pub async fn permanently_delete_entry(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<Uuid>,
    Valid(input): Valid<VersionInput>,
) -> laravel::Result<Json<serde_json::Value>> {
    let entry = owned_entry(user.id, id).await?;
    if input.expected_version != entry.record_version {
        return Err(VaultConflict.into());
    }
    entry.delete().await?;
    Ok(Json(serde_json::json!({ "deleted": true })))
}

pub async fn folders(Authenticated(user): Authenticated<User>) -> laravel::Result<Json<Vec<FolderResponse>>> {
    let Some(vault) = Vault::query().filter(Vault::user_id.eq(user.id)).first().await? else {
        return Ok(Json(Vec::new()));
    };
    Ok(Json(
        VaultFolder::query()
            .filter(VaultFolder::user_id.eq(user.id))
            .filter(VaultFolder::vault_id.eq(vault.id))
            .get()
            .await?
            .into_iter()
            .map(folder_response)
            .collect(),
    ))
}

pub async fn store_folder(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<FolderInput>,
) -> laravel::Result<Json<FolderResponse>> {
    let vault = ensure_vault(user.id).await?;
    let payload = FolderPayload {
        name: input.name.trim().to_owned(),
        parent_id: input.parent_id,
    };
    let ciphertext = encrypt(&payload)?;
    let folder = create!(VaultFolder {
        vault_id: vault.id,
        user_id: user.id,
        ciphertext: &ciphertext,
        nonce: "server-managed",
        format_version: 2,
        record_version: 1,
    })
    .await?;
    Ok(Json(folder_response(folder)))
}

pub async fn delete_folder(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<Uuid>,
) -> laravel::Result<Json<serde_json::Value>> {
    let folder = VaultFolder::query()
        .filter(VaultFolder::id.eq(id))
        .filter(VaultFolder::user_id.eq(user.id))
        .first_or_fail()
        .await?;
    folder.delete().await?;
    Ok(Json(serde_json::json!({ "deleted": true })))
}

async fn owned_entry(user_id: u64, id: Uuid) -> laravel::Result<VaultEntry> {
    Ok(VaultEntry::query()
        .filter(VaultEntry::id.eq(id))
        .filter(VaultEntry::user_id.eq(user_id))
        .first_or_fail()
        .await?)
}

fn entry_response(entry: VaultEntry) -> EntryResponse {
    let payload = decrypt::<EntryPayload>(&entry.ciphertext);
    let readable = payload.is_some();
    let payload = payload.unwrap_or(EntryPayload {
        title: "Unreadable entry".to_owned(),
        username: String::new(),
        password: String::new(),
        url: String::new(),
        notes: String::new(),
        tags: Vec::new(),
        folder_id: None,
        favourite: false,
    });
    EntryResponse {
        id: entry.id,
        title: payload.title,
        username: payload.username,
        password: payload.password,
        url: payload.url,
        notes: payload.notes,
        tags: payload.tags,
        folder_id: payload.folder_id,
        favourite: payload.favourite,
        created_at: entry.created_at,
        updated_at: entry.updated_at,
        deleted_at: entry.deleted_at,
        original_folder_id: entry.original_folder_id,
        record_version: entry.record_version,
        readable,
        error: (!readable).then(|| "This record uses an older encryption format and was preserved.".to_owned()),
    }
}

fn folder_response(folder: VaultFolder) -> FolderResponse {
    let payload = decrypt::<FolderPayload>(&folder.ciphertext);
    let readable = payload.is_some();
    let payload = payload.unwrap_or(FolderPayload {
        name: "Unreadable folder".to_owned(),
        parent_id: None,
    });
    FolderResponse {
        id: folder.id,
        name: payload.name,
        parent_id: payload.parent_id,
        record_version: folder.record_version,
        readable,
        error: (!readable).then(|| "This folder uses an older encryption format and was preserved.".to_owned()),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use laravel::crypt::{Cipher, Encrypter};

    #[test]
    fn server_entry_payload_round_trips_with_authenticated_encryption() {
        let encrypter = Encrypter::new(Encrypter::generate_key(Cipher::Aes256Gcm), Cipher::Aes256Gcm).unwrap();
        let original = EntryPayload {
            title: "Northstar Mail".to_owned(),
            username: "sample@example.test".to_owned(),
            password: "sample-password".to_owned(),
            url: "https://example.test".to_owned(),
            notes: "fictional test credential".to_owned(),
            tags: vec!["work".to_owned()],
            folder_id: None,
            favourite: true,
        };
        let ciphertext = encrypter.encrypt(&original).unwrap();
        let recovered: EntryPayload = encrypter.decrypt(&ciphertext).unwrap();

        assert_eq!(recovered.title, original.title);
        assert_eq!(recovered.password, original.password);
        assert_eq!(recovered.tags, original.tags);
    }
}
