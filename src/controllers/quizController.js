/**
 * BrainBolt - Quiz controller
 * routes -> controller -> service
 */

const quizService = require('../services/quizService');
const metricsService = require('../services/metricsService');
const { success, error } = require('../helpers');

async function getNextQuestion(req, res) {
  const userId = req.query.userId;
  if (!userId) {
    return error(res, 'userId is required', 400);
  }
  const sessionId = req.query.sessionId || null;

  try {
    const result = await quizService.getNextQuestion(userId, sessionId);
    if (result.error === 'SESSION_REPLACED') {
      return error(res, result.message || 'Logged in on another device', 401, { code: 'SESSION_REPLACED' });
    }
    if (result.error === 'QUIZ_ENDED') {
      return success(res, { quizEnded: true, reason: result.reason, sessionId: result.sessionId });
    }
    return success(res, result);
  } catch (err) {
    console.error(err);
    return error(res, 'Internal Server Error', 500);
  }
}

async function submitAnswer(req, res) {
  const { userId, sessionId, questionId: rawQuestionId, answer, stateVersion, answerIdempotencyKey } = req.body || {};
  if (!userId || rawQuestionId === undefined || rawQuestionId === null || answer === undefined) {
    return error(res, 'Missing required fields: userId, questionId, answer', 400);
  }
  const questionId = parseInt(rawQuestionId, 10);
  if (Number.isNaN(questionId) || questionId < 1) {
    return error(res, 'questionId must be a positive integer', 400);
  }
  // sessionId optional (e.g. device switch); stored in answer_log for analytics only

  try {
    const result = await quizService.submitAnswer(
      userId,
      sessionId || null,
      questionId,
      answer,
      stateVersion,
      answerIdempotencyKey
    );
    if (result.error === 'SESSION_REPLACED') {
      return error(res, result.message || 'Logged in on another device', 401, { code: 'SESSION_REPLACED' });
    }
    if (result.error === 'QUESTION_NOT_FOUND') {
      return error(res, 'Question not found', 404);
    }
    if (result.error === 'STATE_VERSION_MISMATCH') {
      return error(res, 'State version mismatch', 409, { expectedVersion: result.expectedVersion });
    }
    return success(res, result);
  } catch (err) {
    console.error(err);
    return error(res, 'Internal Server Error', 500);
  }
}

function getMetrics(req, res) {
  const userId = req.query.userId;
  if (!userId) {
    return error(res, 'userId is required', 400);
  }

  try {
    const result = metricsService.getMetrics(userId);
    if (!result) {
      return error(res, 'User not found or has no state', 404);
    }
    return success(res, result);
  } catch (err) {
    console.error(err);
    return error(res, 'Internal Server Error', 500);
  }
}

module.exports = {
  getNextQuestion,
  submitAnswer,
  getMetrics,
};
