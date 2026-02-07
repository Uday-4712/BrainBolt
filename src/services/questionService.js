/**
 * BrainBolt - Question service
 * Handles cache (get/set/del) at service layer. DAO is pure DB.
 */

const QuestionDao = require('../dao/QuestionDao');
const redis = require('../redis');
const config = require('../config');

const CACHE_TTL = config.redis.ttl.question;
const POOL_CACHE_TTL = config.redis.ttl.questionsByDifficulty;
const { minDifficulty, maxDifficulty } = config.quiz;

const KEYS = {
  question: (id) => `question:${id}`,
  pool: (diff) => `questions:d:${diff}`,
};

async function getById(questionId) {
  const cached = await redis.get(KEYS.question(questionId));
  if (cached) return cached;

  const row = QuestionDao.findById(questionId);
  if (row) await redis.set(KEYS.question(questionId), row, CACHE_TTL);
  return row;
}

async function getRandomByDifficulty(difficulty, excludeIds = []) {
  const cacheKey = KEYS.pool(difficulty);
  let rows = await redis.get(cacheKey);
  // Treat missing or empty cache as miss so we always hit DB when cache is empty (e.g. new deploy or stale "[]")
  if (!rows || !Array.isArray(rows) || rows.length === 0) {
    rows = QuestionDao.findByDifficulty(difficulty);
    if (rows.length > 0) await redis.set(cacheKey, rows, POOL_CACHE_TTL);
  }

  const exclude = Array.isArray(excludeIds) ? excludeIds : [];
  const filtered = exclude.length > 0 ? rows.filter((r) => !exclude.includes(Number(r.id))) : rows;
  if (filtered.length === 0) return null;
  return filtered[Math.floor(Math.random() * filtered.length)];
}

/**
 * Get a random question at the given difficulty, or at any difficulty if none at that level.
 * Ensures new users get a question when the DB has questions at any level (e.g. seed run from different cwd).
 */
async function getRandomByDifficultyOrAny(difficulty, excludeIds = []) {
  let question = await getRandomByDifficulty(difficulty, excludeIds);
  if (question) return question;
  for (let d = minDifficulty; d <= maxDifficulty; d++) {
    if (d === difficulty) continue;
    question = await getRandomByDifficulty(d, excludeIds);
    if (question) return question;
  }
  return null;
}

function create(question) {
  const row = QuestionDao.create(question);
  redis.del(KEYS.pool(question.difficulty)).catch(() => {});
  return row;
}

function update(questionId, updates) {
  const existing = QuestionDao.findById(questionId);
  if (!existing) return false;
  const ok = QuestionDao.update(questionId, updates);
  if (ok) {
    redis.del(KEYS.question(questionId)).catch(() => {});
    redis.del(KEYS.pool(existing.difficulty)).catch(() => {});
    const newDiff = updates.difficulty ?? existing.difficulty;
    if (newDiff !== existing.difficulty) redis.del(KEYS.pool(newDiff)).catch(() => {});
  }
  return ok;
}

function remove(questionId) {
  const existing = QuestionDao.findById(questionId);
  if (!existing) return false;
  const ok = QuestionDao.remove(questionId);
  if (ok) {
    redis.del(KEYS.question(questionId)).catch(() => {});
    redis.del(KEYS.pool(existing.difficulty)).catch(() => {});
  }
  return ok;
}

module.exports = {
  getById,
  getRandomByDifficulty,
  getRandomByDifficultyOrAny,
  create,
  update,
  remove,
};
