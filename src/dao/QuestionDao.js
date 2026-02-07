/**
 * BrainBolt - Question DAO
 * Pure DB operations, no cache.
 */

const { getDb, save, queryOne, queryAll } = require('../db');
const { TABLE } = require('../models/Question');

function findById(questionId) {
  const id = Number(questionId);
  if (Number.isNaN(id) || id < 1) return null;
  return queryOne(`SELECT * FROM ${TABLE} WHERE id = ?`, [id]);
}

function findByDifficulty(difficulty) {
  return queryAll(`SELECT * FROM ${TABLE} WHERE difficulty = ?`, [difficulty]);
}

function getRandomByDifficulty(difficulty, excludeIds = []) {
  const rows = findByDifficulty(difficulty);
  const filtered = excludeIds.length > 0 ? rows.filter((r) => !excludeIds.includes(r.id)) : rows;
  if (filtered.length === 0) return null;
  return filtered[Math.floor(Math.random() * filtered.length)];
}

function create(question) {
  const database = getDb();
  database.run(
    `INSERT INTO ${TABLE} (difficulty, prompt, choices, correctAnswerHash, tags)
     VALUES (?, ?, ?, ?, ?)`,
    [
      question.difficulty,
      question.prompt,
      typeof question.choices === 'string' ? question.choices : JSON.stringify(question.choices),
      question.correctAnswerHash,
      question.tags ? (typeof question.tags === 'string' ? question.tags : JSON.stringify(question.tags)) : null,
    ]
  );
  save();
  return queryOne(`SELECT last_insert_rowid() as id`);
}

function update(questionId, updates) {
  const existing = queryOne(`SELECT * FROM ${TABLE} WHERE id = ?`, [questionId]);
  if (!existing) return false;
  const database = getDb();
  const { difficulty, prompt, choices, correctAnswerHash, tags } = updates;
  database.run(
    `UPDATE ${TABLE} SET
       difficulty = COALESCE(?, difficulty),
       prompt = COALESCE(?, prompt),
       choices = COALESCE(?, choices),
       correctAnswerHash = COALESCE(?, correctAnswerHash),
       tags = COALESCE(?, tags)
     WHERE id = ?`,
    [difficulty, prompt, choices, correctAnswerHash, tags, questionId]
  );
  save();
  return true;
}

function remove(questionId) {
  const existing = queryOne(`SELECT * FROM ${TABLE} WHERE id = ?`, [questionId]);
  if (!existing) return false;
  const database = getDb();
  database.run(`DELETE FROM ${TABLE} WHERE id = ?`, [questionId]);
  save();
  return true;
}

module.exports = {
  findById,
  findByDifficulty,
  getRandomByDifficulty,
  create,
  update,
  remove,
};
