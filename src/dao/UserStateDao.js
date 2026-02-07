/**
 * BrainBolt - UserState DAO
 */

const { getDb, save, queryOne } = require('../db');
const config = require('../config');
const { TABLE } = require('../models/UserState');

const { minDifficulty, maxDifficulty } = config.quiz;

function getOrCreate(userId) {
  let row = queryOne(`SELECT * FROM ${TABLE} WHERE userId = ?`, [userId]);
  if (!row) {
    const database = getDb();
    database.run(
      `INSERT INTO ${TABLE} (userId, currentDifficulty, streak, maxStreak, totalScore, stateVersion)
       VALUES (?, ?, 0, 0, 0, 0)`,
      [userId, minDifficulty]
    );
    save();
    row = queryOne(`SELECT * FROM ${TABLE} WHERE userId = ?`, [userId]);
  }
  return row;
}

function findByUserId(userId) {
  return queryOne(`SELECT * FROM ${TABLE} WHERE userId = ?`, [userId]);
}

function updateAfterAnswer(userId, updates) {
  const database = getDb();
  const { currentDifficulty, streak, maxStreak, totalScore, consecutiveWrong, lastQuestionId, lastAnswerAt, stateVersion } = updates;
  database.run(
    `UPDATE ${TABLE} SET
       currentDifficulty = ?,
       streak = ?,
       maxStreak = ?,
       totalScore = ?,
       consecutiveWrong = ?,
       lastQuestionId = ?,
       lastAnswerAt = ?,
       stateVersion = ?
     WHERE userId = ?`,
    [
      Math.max(minDifficulty, Math.min(maxDifficulty, currentDifficulty)),
      streak,
      maxStreak,
      totalScore,
      consecutiveWrong ?? 0,
      lastQuestionId ?? null,
      lastAnswerAt ?? null,
      stateVersion,
      userId,
    ]
  );
  save();
}

function applyStreakDecay(streak, lastAnswerAt) {
  if (!lastAnswerAt || streak <= 0) return streak;
  const lastDate = lastAnswerAt.split('T')[0];
  const today = new Date().toISOString().split('T')[0];
  if (lastDate >= today) return streak;
  const last = new Date(lastDate);
  const now = new Date(today);
  const daysInactive = Math.floor((now - last) / (24 * 60 * 60 * 1000));
  let s = streak;
  for (let i = 0; i < daysInactive; i++) {
    s = Math.floor(s / 2);
  }
  return s;
}

module.exports = {
  getOrCreate,
  findByUserId,
  updateAfterAnswer,
  applyStreakDecay,
};
