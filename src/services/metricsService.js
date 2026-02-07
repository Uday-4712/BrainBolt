/**
 * BrainBolt - Metrics service
 */

const { UserStateDao, AnswerLogDao } = require('../dao');

const RECENT_PERFORMANCE_LIMIT = 5;

function getMetrics(userId) {
  const state = UserStateDao.findByUserId(userId);
  if (!state) {
    return null;
  }

  const totalCount = AnswerLogDao.getTotalCount(userId);
  const correctCount = AnswerLogDao.getCorrectCount(userId);
  const accuracy = totalCount > 0 ? correctCount / totalCount : 0;
  const decayedStreak = UserStateDao.applyStreakDecay(state.streak, state.lastAnswerAt);

  const difficultyHistogram = AnswerLogDao.getDifficultyHistogram(userId);
  const recentPerformance = AnswerLogDao.getHistoryForUser(userId, { limit: RECENT_PERFORMANCE_LIMIT, offset: 0 });

  return {
    currentDifficulty: state.currentDifficulty,
    streak: decayedStreak,
    maxStreak: state.maxStreak,
    totalScore: state.totalScore,
    accuracy: Math.round(accuracy * 1000) / 1000,
    totalAnswered: totalCount,
    correctAnswered: correctCount,
    difficultyHistogram,
    recentPerformance: recentPerformance.map((r) => ({
      questionId: r.questionId,
      difficulty: r.difficulty,
      correct: r.correct === 1,
      scoreDelta: r.scoreDelta,
      streakAtAnswer: r.streakAtAnswer,
      answeredAt: r.answeredAt,
    })),
  };
}

module.exports = { getMetrics };
