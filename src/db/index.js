/**
 * BrainBolt - SQLite database setup (sql.js - pure JS, no native deps)
 * Loads from file or creates new. Call save() after mutations to persist.
 * Tables/schema will be added after design discussion.
 */

const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');
const config = require('../config');

let db = null;
let SQL = null;

async function init() {
  if (db) return db;
  SQL = await initSqlJs();
  const dbPath = config.database.path;
  const dbDir = path.dirname(dbPath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }
  const { createTables } = require('./schema');
  createTables();
  return db;
}

function getDb() {
  if (!db) throw new Error('DB not initialized. Call db.init() first.');
  return db;
}

function save() {
  if (!db) return;
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(config.database.path, buffer);
}

/** sql.js compatible: fetch one row or null */
function queryOne(sql, params = []) {
  const database = getDb();
  const stmt = database.prepare(sql);
  stmt.bind(params);
  const row = stmt.step() ? stmt.getAsObject() : null;
  stmt.free();
  return row;
}

/** sql.js compatible: fetch all rows */
function queryAll(sql, params = []) {
  const database = getDb();
  const stmt = database.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

module.exports = {
  init,
  getDb,
  save,
  queryOne,
  queryAll,
};
