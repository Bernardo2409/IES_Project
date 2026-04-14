const { run } = require('../query');

function create({ userId, firstName, lastName, relationship = null, email = null, phone = null, preferredChannel = 'email', isPrimary = false }) {
  return run(
    `
      INSERT INTO emergency_contacts (
        user_id,
        first_name,
        last_name,
        relationship,
        email,
        phone,
        preferred_channel,
        is_primary
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `,
    [userId, firstName, lastName, relationship, email, phone, preferredChannel, isPrimary],
  ).then((result) => result.rows[0]);
}

module.exports = {
  create,
};