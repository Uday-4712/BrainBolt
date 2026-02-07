/**
 * BrainBolt - UserState schema
 * currentDifficulty: persists across sessions
 * streak: resets on wrong, decays floor/2 per calendar day
 */

const TABLE = 'user_state';

const COLUMNS = {
  userId: 'TEXT PRIMARY KEY',
  currentDifficulty: 'INTEGER NOT NULL DEFAULT 1',
  streak: 'INTEGER NOT NULL DEFAULT 0',
  maxStreak: 'INTEGER NOT NULL DEFAULT 0',
  totalScore: 'INTEGER NOT NULL DEFAULT 0',
  consecutiveWrong: 'INTEGER NOT NULL DEFAULT 0',
  lastQuestionId: 'INTEGER',
  lastAnswerAt: 'TEXT',
  stateVersion: 'INTEGER NOT NULL DEFAULT 0',
};

module.exports = {
  TABLE,
  COLUMNS,
};
