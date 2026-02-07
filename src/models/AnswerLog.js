/**
 * BrainBolt - AnswerLog schema
 * Unique (userId, questionId). sessionId stored for analytics (which session/device the answer came from).
 */

const TABLE = 'answer_log';

const COLUMNS = {
  id: 'INTEGER PRIMARY KEY AUTOINCREMENT',
  userId: 'TEXT NOT NULL',
  sessionId: 'TEXT NOT NULL',
  questionId: 'INTEGER NOT NULL',
  answerIdempotencyKey: 'TEXT NOT NULL',
  difficulty: 'INTEGER NOT NULL',
  answer: 'TEXT NOT NULL',
  correct: 'INTEGER NOT NULL',
  scoreDelta: 'INTEGER NOT NULL DEFAULT 0',
  streakAtAnswer: 'INTEGER NOT NULL DEFAULT 0', // streak at that moment (answering that question)
  answeredAt: "TEXT NOT NULL DEFAULT (datetime('now'))",
};

module.exports = {
  TABLE,
  COLUMNS,
};
