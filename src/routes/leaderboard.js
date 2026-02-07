/**
 * BrainBolt - Leaderboard API routes (under /v1/leaderboard)
 * GET /score       - Top users by total score (paginated, ?limit=&offset=)
 * GET /streak     - Top users by max streak (paginated, ?limit=&offset=)
 * GET /score/rank - Rank of user by score (?userId=)
 * GET /streak/rank - Rank of user by streak (?userId=)
 */

const express = require('express');
const router = express.Router();
const leaderboardController = require('../controllers/leaderboardController');

router.get('/score', leaderboardController.getScore);
router.get('/score/rank', leaderboardController.getScoreRank);
router.get('/streak', leaderboardController.getStreak);
router.get('/streak/rank', leaderboardController.getStreakRank);

module.exports = router;
