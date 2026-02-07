/**
 * BrainBolt - Database schema
 * Designed from our discussion: adaptive difficulty (1-50), streak + decay, scoring.
 * Assignment schema used as reference only.
 */

const { getDb } = require('./index');

function createTables() {
  const database = getDb();

  database.exec(`
    --Users: minimal, id is the user identifier (from auth/client)
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Questions: difficulty 1 to N (50 now, extensible via config)
    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      difficulty INTEGER NOT NULL,
      prompt TEXT NOT NULL,
      choices TEXT NOT NULL,
      correctAnswerHash TEXT NOT NULL,
      tags TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- User state: adaptive algorithm state per user
    -- lastAnswerAt: used for streak decay (calendar day diff)
    -- stateVersion: optimistic concurrency for submitAnswer
    CREATE TABLE IF NOT EXISTS user_state (
      userId TEXT PRIMARY KEY,
      currentDifficulty INTEGER NOT NULL DEFAULT 1,
      streak INTEGER NOT NULL DEFAULT 0,
      maxStreak INTEGER NOT NULL DEFAULT 0,
      totalScore INTEGER NOT NULL DEFAULT 0,
      consecutiveWrong INTEGER NOT NULL DEFAULT 0,
      lastQuestionId INTEGER,
      lastAnswerAt TEXT,
      stateVersion INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (userId) REFERENCES users(id),
      FOREIGN KEY (lastQuestionId) REFERENCES questions(id)
    );

    -- Answer log: one row per answer; idempotent per (userId, questionId) — user is done with a question once answered in any session
    -- sessionId stored for analytics (session when first answered)
    CREATE TABLE IF NOT EXISTS answer_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId TEXT NOT NULL,
      sessionId TEXT NOT NULL,
      questionId INTEGER NOT NULL,
      answerIdempotencyKey TEXT NOT NULL,
      difficulty INTEGER NOT NULL,
      answer TEXT NOT NULL,
      correct INTEGER NOT NULL,
      scoreDelta INTEGER NOT NULL DEFAULT 0,
      streakAtAnswer INTEGER NOT NULL DEFAULT 0,
      answeredAt TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(userId, questionId),
      FOREIGN KEY (userId) REFERENCES users(id),
      FOREIGN KEY (questionId) REFERENCES questions(id)
    );

    CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON questions(difficulty);
    CREATE INDEX IF NOT EXISTS idx_answer_log_userId ON answer_log(userId);
    CREATE INDEX IF NOT EXISTS idx_answer_log_answeredAt ON answer_log(answeredAt);
    CREATE INDEX IF NOT EXISTS idx_user_state_totalScore ON user_state(totalScore DESC);
    CREATE INDEX IF NOT EXISTS idx_user_state_maxStreak ON user_state(maxStreak DESC);
  `);

  try {
    database.run(`ALTER TABLE user_state ADD COLUMN consecutiveWrong INTEGER NOT NULL DEFAULT 0`);
  } catch (_) {
    // Column already exists (new DBs have it in CREATE TABLE; old DBs get it via this migration)
  }

  try {
    database.run(`CREATE UNIQUE INDEX IF NOT EXISTS idx_answer_log_user_question ON answer_log(userId, questionId)`);
  } catch (_) {
    // Index exists or table has duplicate (userId, questionId) from pre-migration data
  }

  // Active quiz session per user (single-device). Fallback when Redis is unavailable.
  try {
    database.run(`ALTER TABLE users ADD COLUMN session_id TEXT`);
  } catch (_) {
    // Column already exists
  }
}

module.exports = { createTables };
