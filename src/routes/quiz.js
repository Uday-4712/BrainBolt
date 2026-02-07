/**
 * BrainBolt - Quiz API routes
 * GET  /v1/quiz/next   - Get next question
 * POST /v1/quiz/answer - Submit answer
 * GET  /v1/quiz/metrics - Get user metrics (paginated recentPerformance)
 */

const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quizController');

router.get('/next', quizController.getNextQuestion);
router.post('/answer', quizController.submitAnswer);
router.get('/metrics', quizController.getMetrics);

module.exports = router;
