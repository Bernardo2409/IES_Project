const { run } = require('../query');

function create({ userId, activityType, startedAt, endedAt = null, caloriesBurned = null, distanceKm = null, steps = null }) {
  return run(
    `
      INSERT INTO activities (
        user_id,
        activity_type,
        started_at,
        ended_at,
        calories_burned,
        distance_km,
        steps
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `,
    [userId, activityType, startedAt, endedAt, caloriesBurned, distanceKm, steps],
  ).then((result) => result.rows[0]);
}

module.exports = {
  create,
};