const pool = require('./src/database/db');

async function check() {
  try {
    const result = await pool.query(`
      SELECT *
      FROM daily_challenge_records
      ORDER BY submitted_at DESC
      LIMIT 10
    `);

    console.log(result.rows);
  } catch (error) {
    console.log('Database error:', error.message);
  } finally {
    await pool.end();
  }
}

check();
