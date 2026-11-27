const pool = require('./src/database/db');

async function checkConstraints() {
  try {
    const result = await pool.query(`
      SELECT
        conname,
        pg_get_constraintdef(oid) AS definition
      FROM pg_constraint
      WHERE conrelid = 'daily_challenge_records'::regclass
    `);

    console.log(result.rows);
  } catch (error) {
    console.log('Database error:', error.message);
  } finally {
    await pool.end();
  }
}

checkConstraints();
