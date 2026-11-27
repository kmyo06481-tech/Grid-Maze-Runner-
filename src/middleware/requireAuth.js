
const crypto = require('crypto');
const pool = require('../database/db');

// Authentication Middleware
async function requireAuth(req, res, next) {
  try {
    const sessionToken = req.cookies?.session_token;

    if (!sessionToken) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please login.'
      });
    }

    const tokenHash = crypto
      .createHash('sha256')
      .update(sessionToken)
      .digest('hex');

    const result = await pool.query(
      `SELECT
         user_sessions.user_id,
         users.username,
         users.email
       FROM user_sessions
       JOIN users
         ON users.id = user_sessions.user_id
       WHERE user_sessions.token_hash = $1
         AND user_sessions.expires_at > NOW()`,
      [tokenHash]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired session. Please login again.'
      });
    }

    req.user = result.rows[0];

    next();

  } catch (error) {
    console.error('Authentication error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Authentication failed.'
    });
  }
}

module.exports = requireAuth;
