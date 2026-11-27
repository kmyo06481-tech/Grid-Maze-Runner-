const pool = require('./src/database/db');

async function checkTable() {
  try {
    const result = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'game_results'
      ORDER BY ordinal_position
    `);

    console.table(result.rows);
  } catch (error) {
    console.log('Database error:', error.message);
  } finally {
    await pool.end();
  }
}

checkTable();
