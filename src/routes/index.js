/**
 * BrainBolt - API routes
 * Mounts quiz, leaderboard, and metrics under /v1.
 */

const express = require('express');
const router = express.Router();

// Placeholder: quiz routes (next, answer, metrics)
const quizRoutes = require('./quiz');
router.use('/quiz', quizRoutes);

// Placeholder: leaderboard routes (score, streak)
const leaderboardRoutes = require('./leaderboard');
router.use('/leaderboard', leaderboardRoutes);

module.exports = router;
