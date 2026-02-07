/**
 * BrainBolt - Leaderboard service
 */

const LeaderboardDao = require('../dao/LeaderboardDao');

async function getTopByScore({ limit, offset }) {
  const [items, total] = await Promise.all([
    LeaderboardDao.getTopByScore({ limit, offset }),
    LeaderboardDao.getScoreCount(),
  ]);
  return { items, pagination: { limit, offset, total } };
}

async function getTopByStreak({ limit, offset }) {
  const [items, total] = await Promise.all([
    LeaderboardDao.getTopByStreak({ limit, offset }),
    LeaderboardDao.getStreakCount(),
  ]);
  return { items, pagination: { limit, offset, total } };
}

async function getScoreRank(userId) {
  const [rank, total] = await Promise.all([
    LeaderboardDao.getScoreRank(userId),
    LeaderboardDao.getScoreCount(),
  ]);
  return { userId, rank, total };
}

async function getStreakRank(userId) {
  const [rank, total] = await Promise.all([
    LeaderboardDao.getStreakRank(userId),
    LeaderboardDao.getStreakCount(),
  ]);
  return { userId, rank, total };
}

module.exports = {
  getTopByScore,
  getTopByStreak,
  getScoreRank,
  getStreakRank,
};
