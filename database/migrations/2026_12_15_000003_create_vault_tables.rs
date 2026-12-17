use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema().create("vaults", |table| {
        table.uuid("id").primary();
        table.foreign_id("user_id").constrained().cascade_on_delete();
        table.integer("format_version");
        table.string("kdf_algorithm");
        table.long_text("kdf_parameters");
        table.string("salt");
        table.long_text("wrapped_data_key");
        table.integer("record_version").default(1);
        table.timestamps();
        table.unique(["user_id"]);
    }).await?;

    tx.schema().create("vault_entries", |table| {
        table.uuid("id").primary();
        table.foreign_uuid("vault_id").references("vaults").column("id").cascade_on_delete();
        table.foreign_id("user_id").constrained().cascade_on_delete();
        table.long_text("ciphertext");
        table.string("nonce");
        table.integer("format_version");
        table.integer("record_version").default(1);
        table.timestamp("deleted_at").nullable();
        table.uuid("original_folder_id").nullable();
        table.timestamps();
        table.index(["user_id", "vault_id"]);
        table.index(["user_id", "deleted_at"]);
    }).await?;

    tx.schema().create("vault_folders", |table| {
        table.uuid("id").primary();
        table.foreign_uuid("vault_id").references("vaults").column("id").cascade_on_delete();
        table.foreign_id("user_id").constrained().cascade_on_delete();
        table.long_text("ciphertext");
        table.string("nonce");
        table.integer("format_version");
        table.integer("record_version").default(1);
        table.timestamps();
        table.index(["user_id", "vault_id"]);
    }).await
}
