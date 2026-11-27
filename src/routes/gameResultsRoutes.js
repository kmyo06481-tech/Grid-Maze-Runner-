const express = require('express');
const router = express.Router();

const {
  saveGameResult,
  getGameHistory,
  getGameStatistics
} = require('../controllers/gameController');

const requireAuth = require('../middleware/requireAuth');

// Save Game Result (Login Required)
router.post('/', requireAuth, saveGameResult);

// Get Game History (Login Required)
router.get('/history', requireAuth, getGameHistory);

// Get Game Statistics (Login Required)
router.get('/statistics', requireAuth, getGameStatistics);

module.exports = router;