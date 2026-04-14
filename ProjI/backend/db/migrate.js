const fs = require('fs');
const path = require('path');
const { withClient } = require('./connection');

async function ensureMigrationTable(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      file_name text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `);
}

async function getAppliedMigrations(client) {
  const result = await client.query('SELECT file_name FROM schema_migrations');
  return new Set(result.rows.map((row) => row.file_name));
}

async function applyMigration(client, migrationPath) {
  const fileName = path.basename(migrationPath);
  const sql = fs.readFileSync(migrationPath, 'utf8');

  await client.query('BEGIN');

  try {
    await client.query(sql);
    await client.query('INSERT INTO schema_migrations (file_name) VALUES ($1)', [fileName]);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  }
}

async function migrate() {
  return withClient(async (client) => {
    await ensureMigrationTable(client);
    const appliedMigrations = await getAppliedMigrations(client);
    const migrationsDir = path.join(__dirname, '..', 'migrations');
    const migrationFiles = fs
      .readdirSync(migrationsDir)
      .filter((fileName) => fileName.endsWith('.sql'))
      .sort();

    for (const fileName of migrationFiles) {
      if (!appliedMigrations.has(fileName)) {
        await applyMigration(client, path.join(migrationsDir, fileName));
      }
    }
  });
}

module.exports = {
  migrate,
};