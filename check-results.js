const pool = require('./src/database/db');

async function checkResults() {
  try {
    const result = await pool.query(`
      SELECT
        u.username,
        g.game_mode,
        g.moves,
        g.played_at,
        d.challenge_date,
        d.id AS daily_record_id
      FROM game_results g
      JOIN users u ON u.id = g.user_id
      LEFT JOIN daily_challenge_records d
        ON d.game_result_id = g.id
      ORDER BY g.played_at DESC
      LIMIT 10
    `);

    console.log(result.rows);

  } catch (error) {
    console.log('Database error:', error.message);

  } finally {
    await pool.end();
  }
}

checkResults();
