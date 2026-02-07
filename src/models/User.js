/**
 * BrainBolt - User schema
 */

const TABLE = 'users';

const COLUMNS = {
  id: 'TEXT PRIMARY KEY',
  name: 'TEXT NOT NULL',
  email: 'TEXT NOT NULL',
  createdAt: "TEXT NOT NULL DEFAULT (datetime('now'))",
};

module.exports = {
  TABLE,
  COLUMNS,
};
