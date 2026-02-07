/**
 * BrainBolt - Leaderboard DAO
 * Leaderboard lives on Redis for real-time rank/top. Source of truth for score/streak is user_state (no separate leaderboard tables).
 */

const redis = require('../redis');
const { queryOne, queryAll } = require('../db');
const { TABLE: USER_STATE_TABLE } = require('../models/UserState');

const REDIS_KEY_SCORE = 'leaderboard:score';
const REDIS_KEY_STREAK = 'leaderboard:streak';

/** Write to Redis only; totalScore is already in user_state. */
async function upsertScore(userId, totalScore) {
  if (redis.isConnected()) {
    await redis.zadd(REDIS_KEY_SCORE, totalScore, userId);
  }
}

/** Write to Redis only; maxStreak is already in user_state. */
async function upsertStreak(userId, maxStreak) {
  if (redis.isConnected()) {
    await redis.zadd(REDIS_KEY_STREAK, maxStreak, userId);
  }
}

async function getTopByScore({ limit = 20, offset = 0 } = {}) {
  if (redis.isConnected()) {
    const raw = await redis.zrevrange(REDIS_KEY_SCORE, offset, offset + limit - 1, true);
    return raw.map(({ member, score }) => ({
      userId: member,
      totalScore: Math.round(Number(score)),
      updatedAt: null,
    }));
  }
  return queryAll(
    `SELECT userId, totalScore
     FROM ${USER_STATE_TABLE}
     ORDER BY totalScore DESC
     LIMIT ? OFFSET ?`,
    [limit, offset]
  );
}

async function getTopByStreak({ limit = 20, offset = 0 } = {}) {
  if (redis.isConnected()) {
    const raw = await redis.zrevrange(REDIS_KEY_STREAK, offset, offset + limit - 1, true);
    return raw.map(({ member, score }) => ({
      userId: member,
      maxStreak: Math.round(Number(score)),
      updatedAt: null,
    }));
  }
  return queryAll(
    `SELECT userId, maxStreak
     FROM ${USER_STATE_TABLE}
     ORDER BY maxStreak DESC
     LIMIT ? OFFSET ?`,
    [limit, offset]
  );
}

async function getScoreCount() {
  if (redis.isConnected()) {
    return await redis.zcard(REDIS_KEY_SCORE);
  }
  const row = queryOne(`SELECT COUNT(*) as count FROM ${USER_STATE_TABLE}`);
  return row?.count ?? 0;
}

async function getStreakCount() {
  if (redis.isConnected()) {
    return await redis.zcard(REDIS_KEY_STREAK);
  }
  const row = queryOne(`SELECT COUNT(*) as count FROM ${USER_STATE_TABLE}`);
  return row?.count ?? 0;
}

function getScoreRankFromDb(userId) {
  const exists = queryOne(`SELECT 1 FROM ${USER_STATE_TABLE} WHERE userId = ?`, [userId]);
  if (!exists) return null;
  const row = queryOne(
    `SELECT COUNT(*) + 1 as rank
     FROM ${USER_STATE_TABLE}
     WHERE totalScore > (SELECT totalScore FROM ${USER_STATE_TABLE} WHERE userId = ?)`,
    [userId]
  );
  return row?.rank ?? null;
}

async function getScoreRank(userId) {
  if (redis.isConnected()) {
    const r = await redis.zrevrank(REDIS_KEY_SCORE, userId);
    if (r !== null) return r + 1;
    // User not in Redis (e.g. Redis restarted or was down when they submitted); fall back to DB
  }
  return getScoreRankFromDb(userId);
}

function getStreakRankFromDb(userId) {
  const exists = queryOne(`SELECT 1 FROM ${USER_STATE_TABLE} WHERE userId = ?`, [userId]);
  if (!exists) return null;
  const row = queryOne(
    `SELECT COUNT(*) + 1 as rank
     FROM ${USER_STATE_TABLE}
     WHERE maxStreak > (SELECT maxStreak FROM ${USER_STATE_TABLE} WHERE userId = ?)`,
    [userId]
  );
  return row?.rank ?? null;
}

async function getStreakRank(userId) {
  if (redis.isConnected()) {
    const r = await redis.zrevrank(REDIS_KEY_STREAK, userId);
    if (r !== null) return r + 1;
    // User not in Redis; fall back to DB
  }
  return getStreakRankFromDb(userId);
}

module.exports = {
  upsertScore,
  upsertStreak,
  getTopByScore,
  getTopByStreak,
  getScoreCount,
  getStreakCount,
  getScoreRank,
  getStreakRank,
};
