
const pool = require('../database/db');


// Save completed game result
async function saveGameResult(req, res) {
      require('fs').appendFileSync(
    require('path').join(__dirname, '../../daily-debug.log'),
    'HANDLER REACHED: ' + JSON.stringify(req.body) + '\n'
  );
  let client;

  try {
    const { game_mode, moves, duration_seconds } = req.body;

    if (!['daily', 'practice'].includes(game_mode)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid game mode.'
      });
    }

    if (
      !Number.isInteger(moves) ||
      moves < 0 ||
      !Number.isInteger(duration_seconds) ||
      duration_seconds < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid game statistics.'
      });
    }

    // Practice Mode: unlimited attempts
    if (game_mode === 'practice') {
      const result = await pool.query(
        `INSERT INTO game_results
          (user_id, game_mode, moves, duration_seconds, completed)
         VALUES ($1, $2, $3, $4, TRUE)
         RETURNING id, game_mode, moves, duration_seconds, completed, played_at`,
        [
          req.user.user_id,
          game_mode,
          moves,
          duration_seconds
        ]
      );

      return res.status(201).json({
        success: true,
        message: 'Game result saved successfully.',
        result: result.rows[0]
      });
    }

    // Daily Challenge: only one completed attempt per day
    require('fs').appendFileSync('daily-debug.log', 'DAILY BRANCH REACHED\n');
    client = await pool.connect();

    await client.query('BEGIN');

    const dateResult = await client.query(
      `SELECT (NOW() AT TIME ZONE 'Asia/Yangon')::date AS challenge_date`
    );

    const challengeDate = dateResult.rows[0].challenge_date;

    const result = await client.query(
      `INSERT INTO game_results
        (user_id, game_mode, moves, duration_seconds, completed)
       VALUES ($1, 'daily', $2, $3, TRUE)
       RETURNING id, game_mode, moves, duration_seconds, completed, played_at`,
      [
        req.user.user_id,
        moves,
        duration_seconds
      ]
    );

    const savedResult = result.rows[0];

    const dailyRecord = await client.query(
      `INSERT INTO daily_challenge_records
        (user_id, challenge_date, game_result_id, moves, duration_seconds, completed)
       VALUES ($1, $2, $3, $4, $5, TRUE)
       ON CONFLICT (user_id, challenge_date) DO NOTHING
       RETURNING id`,
      [
        req.user.user_id,
        challengeDate,
        savedResult.id,
        moves,
        duration_seconds
      ]
    );

    if (dailyRecord.rows.length === 0) {
      await client.query('ROLLBACK');

      return res.status(409).json({
        success: false,
        message: "You have already completed today's Daily Challenge."
      });
    }

    await client.query('COMMIT');

    return res.status(201).json({
      success: true,
      message: 'Daily Challenge result saved successfully.',
      result: savedResult
    });

  } catch (error) {
    if (client) {
      await client.query('ROLLBACK').catch(() => {});
    }

    console.error('Save game result error:', error);
console.error('Save game result stack:', error.stack);

    return res.status(500).json({
      success: false,
      message: 'Unable to save game result.'
    });

  } finally {
    if (client) {
      client.release();
    }
  }
}

// Get user's game history
async function getGameHistory(req, res) {
    console.log('DEBUG: UPDATED getGameStatistics is running');
  try {
    const result = await pool.query(
      `SELECT
         id,
         game_mode,
         moves,
         duration_seconds,
         completed,
         played_at
       FROM game_results
       WHERE user_id = $1
       ORDER BY played_at DESC
       LIMIT 50`,
      [req.user.user_id]
    );

    return res.json({
      success: true,
      message: 'Game history retrieved successfully.',
      total: result.rows.length,
      history: result.rows
    });

  } catch (error) {
    console.error('Get game history error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve game history.'
    });
  }
}

// Get user's game statistics
async function getGameStatistics(req, res) {
    console.log('CHECK: CURRENT GAME STATISTICS CONTROLLER');
  try {
    const result = await pool.query(
      `SELECT
         COUNT(*) FILTER (WHERE completed = TRUE) AS games_completed,
         MIN(moves) FILTER (WHERE completed = TRUE) AS best_moves,
         MIN(duration_seconds) FILTER (WHERE completed = TRUE) AS best_time
       FROM game_results
       WHERE user_id = $1`,
      [req.user.user_id]
    );

    // Get completed daily challenge dates
    const dailyResult = await pool.query(
      `SELECT DISTINCT
         (played_at AT TIME ZONE 'Asia/Yangon')::date::text AS challenge_day
       FROM game_results
       WHERE user_id = $1
         AND game_mode = 'daily'
         AND completed = TRUE
       ORDER BY challenge_day DESC`,
      [req.user.user_id]
    );

    // Calculate current streak
    const todayResult = await pool.query(
      `SELECT (NOW() AT TIME ZONE 'Asia/Yangon')::date::text AS today`
    );

    const dates = dailyResult.rows.map(row => row.challenge_day);
    const today = new Date(`${todayResult.rows[0].today}T00:00:00Z`);
    const dailyCompletedToday = dates.includes(todayResult.rows[0].today);

    let currentStreak = 0;

    if (dates.length > 0) {
      const latestDate = new Date(`${dates[0]}T00:00:00Z`);
      const daysSinceLatest = Math.floor(
        (today - latestDate) / 86400000
      );

      if (daysSinceLatest <= 1) {
        let expectedDate = latestDate;

        for (const dateString of dates) {
          const actualDate = new Date(`${dateString}T00:00:00Z`);

          if (actualDate.getTime() !== expectedDate.getTime()) {
            break;
          }

          currentStreak++;
          expectedDate = new Date(
            expectedDate.getTime() - 86400000
          );
        }
      }
    }

    return res.json({
      success: true,
      message: 'Game statistics retrieved successfully.',
      statistics: {
        games_completed: Number(result.rows[0].games_completed),
        best_moves: result.rows[0].best_moves === null
          ? null
          : Number(result.rows[0].best_moves),
        best_time: result.rows[0].best_time === null
          ? null
          : Number(result.rows[0].best_time),
        current_streak: currentStreak,
daily_completed_today: dailyCompletedToday
      }
    });

  } catch (error) {
    console.error('Get game statistics error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve game statistics.'
    });
  }
}


module.exports = {
  saveGameResult,
  getGameHistory,
  getGameStatistics
};
