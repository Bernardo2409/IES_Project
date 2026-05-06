const { run } = require('../query');

function createMeasurementModule(tableName) {
  return {
    create({ userId, activityId = null, sourceMode = activityId ? 'activity' : 'continuous', measuredAt, value }) {
      return run(
        `
          INSERT INTO ${tableName} (user_id, activity_id, source_mode, measured_at, value)
          VALUES ($1, $2, $3, $4, $5)
          RETURNING *
        `,
        [userId, activityId, sourceMode, measuredAt, value],
      ).then((result) => result.rows[0]);
    },
  };
}

module.exports = {
  createMeasurementModule,
};