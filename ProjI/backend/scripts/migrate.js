const { migrate } = require('../db/migrate');

async function main() {
  try {
    await migrate();
    console.log('Database migrations applied successfully.');
  } catch (error) {
    console.error('Failed to apply database migrations.');
    console.error(error);
    process.exitCode = 1;
  }
}

main();