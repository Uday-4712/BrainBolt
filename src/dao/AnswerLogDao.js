/**
 * BrainBolt - AnswerLog DAO
 * answer_log is source of truth (strong consistency). Answered-question-IDs list: Redis-first for reads, DB fallback, backfill on miss.
 */

const redis = require('../redis');
const { getDb, save, queryOne, queryAll } = require('../db');
const { TABLE } = require('../models/AnswerLog');

const REDIS_KEY_ANSWERED = (userId) => `answered:${userId}`;

/** User can answer a question only once (any session). Returns existing row if already answered. */
function findByUserQuestion(userId, questionId) {
  return queryOne(
    `SELECT * FROM ${TABLE} WHERE userId = ? AND questionId = ?`,
    [userId, questionId]
  );
}

function create(record) {
  const database = getDb();
  database.run(
    `INSERT INTO ${TABLE} (userId, sessionId, questionId, answerIdempotencyKey, difficulty, answer, correct, scoreDelta, streakAtAnswer)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      record.userId,
      record.sessionId,
      record.questionId,
      record.answerIdempotencyKey,
      record.difficulty,
      record.answer,
      record.correct ? 1 : 0,
      record.scoreDelta ?? 0,
      record.streakAtAnswer ?? 0,
    ]
  );
  save();
  if (redis.isConnected()) {
    redis.sadd(REDIS_KEY_ANSWERED(record.userId), record.questionId).catch(() => {});
  }
  return queryOne(`SELECT last_insert_rowid() as id`);
}

function getHistoryForUser(userId, { limit = 20, offset = 0 } = {}) {
  return queryAll(
    `SELECT * FROM ${TABLE} WHERE userId = ? ORDER BY answeredAt DESC LIMIT ? OFFSET ?`,
    [userId, limit, offset]
  );
}

function getCorrectCount(userId) {
  const row = queryOne(`SELECT COUNT(*) as count FROM ${TABLE} WHERE userId = ? AND correct = 1`, [userId]);
  return row?.count ?? 0;
}

function getTotalCount(userId) {
  const row = queryOne(`SELECT COUNT(*) as count FROM ${TABLE} WHERE userId = ?`, [userId]);
  return row?.count ?? 0;
}

function getDifficultyHistogram(userId) {
  return queryAll(
    `SELECT difficulty, COUNT(*) as total, SUM(CASE WHEN correct = 1 THEN 1 ELSE 0 END) as correct
     FROM ${TABLE} WHERE userId = ? GROUP BY difficulty`,
    [userId]
  );
}

/** Question IDs this user has ever answered. DB is source of truth to avoid stale Redis after DB reset. */
async function getAnsweredQuestionIds(userId) {
  const rows = queryAll(
    `SELECT questionId FROM ${TABLE} WHERE userId = ?`,
    [userId]
  );
  const ids = Array.isArray(rows) ? rows.map((r) => Number(r.questionId)) : [];
  if (redis.isConnected() && ids.length > 0) {
    redis.sadd(REDIS_KEY_ANSWERED(userId), ...ids).catch(() => {});
  }
  return ids;
}

module.exports = {
  findByUserQuestion,
  create,
  getHistoryForUser,
  getCorrectCount,
  getTotalCount,
  getDifficultyHistogram,
  getAnsweredQuestionIds,
};
