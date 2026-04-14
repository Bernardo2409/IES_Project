const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.PGHOST || 'db',
  port: Number(process.env.PGPORT || 5432),
  database: process.env.PGDATABASE || 'evo_blast',
  user: process.env.PGUSER || 'evo_blast',
  password: process.env.PGPASSWORD || 'evo_blast',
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