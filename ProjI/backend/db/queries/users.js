const { run } = require('../query');

function create({ firstName, lastName, email, birthDate }) {
  return run(
    `
      INSERT INTO users (first_name, last_name, email, birth_date)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `,
    [firstName, lastName, email, birthDate],
  ).then((result) => result.rows[0]);
}

module.exports = {
  create,
};