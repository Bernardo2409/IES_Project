const { query } = require('./connection');

async function fetchAll(text, params = []) {
  const result = await query(text, params);
  return result.rows;
}

async function fetchOne(text, params = []) {
  const result = await query(text, params);
  return result.rows[0] ?? null;
}

module.exports = {
  fetchAll,
  fetchOne,
  run: query,
};