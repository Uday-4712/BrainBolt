/**
 * BrainBolt - Leaderboard controller
 * routes -> controller -> service
 */

const leaderboardService = require('../services/leaderboardService');
const { parsePagination, success, error } = require('../helpers');

async function getScore(req, res) {
  const { limit, offset } = parsePagination(req);

  try {
    const result = await leaderboardService.getTopByScore({ limit, offset });
    return success(res, result);
  } catch (err) {
    console.error(err);
    return error(res, 'Internal Server Error', 500);
  }
}

async function getStreak(req, res) {
  const { limit, offset } = parsePagination(req);

  try {
    const result = await leaderboardService.getTopByStreak({ limit, offset });
    return success(res, result);
  } catch (err) {
    console.error(err);
    return error(res, 'Internal Server Error', 500);
  }
}

async function getScoreRank(req, res) {
  const userId = req.query.userId;
  if (!userId) {
    return error(res, 'userId is required', 400);
  }
  try {
    const result = await leaderboardService.getScoreRank(userId);
    return success(res, result);
  } catch (err) {
    console.error(err);
    return error(res, 'Internal Server Error', 500);
  }
}

async function getStreakRank(req, res) {
  const userId = req.query.userId;
  if (!userId) {
    return error(res, 'userId is required', 400);
  }
  try {
    const result = await leaderboardService.getStreakRank(userId);
    return success(res, result);
  } catch (err) {
    console.error(err);
    return error(res, 'Internal Server Error', 500);
  }
}

module.exports = {
  getScore,
  getStreak,
  getScoreRank,
  getStreakRank,
};
