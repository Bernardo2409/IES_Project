const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.PGHOST || process.env.DB_HOST || 'db',
  port: Number(process.env.PGPORT || process.env.DB_PORT || 5432),
  database: process.env.PGDATABASE || process.env.DB_NAME || 'ies_project',
  user: process.env.PGUSER || process.env.DB_USER || 'postgres',
  password: process.env.PGPASSWORD || process.env.DB_PASSWORD || 'postgres',
  max: Number(process.env.PGPOOLMAX || 10),
  idleTimeoutMillis: 30000,
});

async function query(text, params) {
  return pool.query(text, params);
}

async function withClient(action) {
  const client = await pool.connect();

  try {
    return await action(client);
  } finally {
    client.release();
  }
}

module.exports = {
  pool,
  query,
  withClient,
};