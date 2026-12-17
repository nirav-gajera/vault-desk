use laravel::model::model;
use laravel::str::Uuid;
use laravel::time::Timestamp;

#[model]
pub struct Vault {
    pub id: Uuid,
    pub user_id: u64,
    pub format_version: i64,
    pub kdf_algorithm: String,
    pub kdf_parameters: String,
    pub salt: String,
    pub wrapped_data_key: String,
    pub record_version: i64,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[model]
pub struct VaultEntry {
    pub id: Uuid,
    pub vault_id: Uuid,
    pub user_id: u64,
    pub ciphertext: String,
    pub nonce: String,
    pub format_version: i64,
    pub record_version: i64,
    pub deleted_at: Option<Timestamp>,
    pub original_folder_id: Option<Uuid>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[model]
pub struct VaultFolder {
    pub id: Uuid,
    pub vault_id: Uuid,
    pub user_id: u64,
    pub ciphertext: String,
    pub nonce: String,
    pub format_version: i64,
    pub record_version: i64,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
