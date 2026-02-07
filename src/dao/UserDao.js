/**
 * BrainBolt - User DAO
 * Pure DB operations, no cache.
 */

const { getDb, save, queryOne } = require('../db');
const { TABLE } = require('../models/User');

function create(userId) {
  const database = getDb();
  database.run(`INSERT OR IGNORE INTO ${TABLE} (id) VALUES (?)`, [userId]);
  save();
}

function findById(userId) {
  return queryOne(`SELECT * FROM ${TABLE} WHERE id = ?`, [userId]);
}

function exists(userId) {
  return !!findById(userId);
}

/** Active session id for single-device enforcement (DB fallback when Redis is down). */
function getSessionId(userId) {
  const row = queryOne(`SELECT session_id FROM ${TABLE} WHERE id = ?`, [userId]);
  const sid = row?.session_id;
  return sid == null || sid === '' ? null : String(sid);
}

/** Set active session id (DB fallback when Redis is down). User row must exist. */
function updateSessionId(userId, sessionId) {
  const database = getDb();
  database.run(`UPDATE ${TABLE} SET session_id = ? WHERE id = ?`, [sessionId || null, userId]);
  save();
}

module.exports = {
  create,
  findById,
  exists,
  getSessionId,
  updateSessionId,
};
