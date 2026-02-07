/**
 * BrainBolt - Question schema
 * difficulty: 1 to maxDifficulty (e.g. 50)
 */

const TABLE = 'questions';

const COLUMNS = {
  id: 'INTEGER PRIMARY KEY AUTOINCREMENT',
  difficulty: 'INTEGER NOT NULL',
  prompt: 'TEXT NOT NULL',
  choices: 'TEXT NOT NULL',
  correctAnswerHash: 'TEXT NOT NULL',
  tags: 'TEXT',
  createdAt: "TEXT NOT NULL DEFAULT (datetime('now'))",
};

module.exports = {
  TABLE,
  COLUMNS,
};
