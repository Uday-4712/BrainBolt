/**
 * BrainBolt - Quiz service
 * Implements adaptive difficulty, streak, scoring per our discussion.
 */

const crypto = require('crypto');
const { UserStateDao, AnswerLogDao, LeaderboardDao, UserDao } = require('../dao');
const questionService = require('./questionService');
const userService = require('./userService');
const redis = require('../redis');
const config = require('../config');
const { minDifficulty, maxDifficulty, streakCap, baseScore, maxConsecutiveWrong } = config.quiz;

const SESSION_KEY_PREFIX = 'session:active:';
const SESSION_TTL = config.redis.ttl.session;

function hashAnswer(answer) {
  const normalized = String(answer || '').trim().toLowerCase();
  return crypto.createHash('sha256').update(normalized).digest('hex');
}

/** Get current active session id for user (single-device enforcement). Redis first; DB fallback when Redis is down. */
async function getActiveSessionId(userId) {
  if (redis.isConnected()) {
    const key = SESSION_KEY_PREFIX + userId;
    const val = await redis.get(key);
    return val == null ? null : String(val);
  }
  return UserDao.getSessionId(userId);
}

/** Set active session for user (new device login). Overwrites any previous. Redis first; DB fallback when Redis is down. */
async function setActiveSession(userId, sessionId) {
  if (redis.isConnected()) {
    await redis.set(SESSION_KEY_PREFIX + userId, sessionId, SESSION_TTL);
    return;
  }
  userService.create(userId);
  UserDao.updateSessionId(userId, sessionId);
}

/** Returns true if the request's session is not the active one (user logged in elsewhere). */
async function isSessionReplaced(userId, sessionId) {
  if (!sessionId) return false;
  const active = await getActiveSessionId(userId);
  return active != null && active !== sessionId;
}

/** Get next question for user. Exits quiz if max wrong or no questions at level. */
async function getNextQuestion(userId, sessionId = null) {
  const existingSession = sessionId && sessionId.trim() !== '';
  const sid = existingSession ? sessionId : crypto.randomUUID();

  // check session validity
  if (existingSession) {
    if (await isSessionReplaced(userId, sessionId)) {
      return { error: 'SESSION_REPLACED', message: 'Logged in on another device. This session is no longer valid.' };
    }
  } else {
    await setActiveSession(userId, sid);
  }

  userService.create(userId);
  // get the user state
  const state = UserStateDao.getOrCreate(userId);

  const consecutiveWrong = state.consecutiveWrong ?? 0;
  // check if the user has reached the max consecutive wrong
  if (consecutiveWrong >= maxConsecutiveWrong) {
    return { error: 'QUIZ_ENDED', reason: 'max_consecutive_wrong', sessionId: sid };
  }

  const decayedStreak = UserStateDao.applyStreakDecay(state.streak, state.lastAnswerAt); // move this to session level
  if (decayedStreak !== state.streak) {
    UserStateDao.updateAfterAnswer(userId, {
      ...state,
      streak: decayedStreak,
      currentDifficulty: state.currentDifficulty,
      maxStreak: state.maxStreak,
      totalScore: state.totalScore,
      consecutiveWrong: state.consecutiveWrong ?? 0,
      lastQuestionId: state.lastQuestionId,
      lastAnswerAt: state.lastAnswerAt,
      stateVersion: state.stateVersion,
    });
  }

  const effectiveStreak = decayedStreak;
  const difficulty = Math.max(minDifficulty, Math.min(maxDifficulty, state.currentDifficulty));

  // Exclude all questions this user has ever answered (Redis-first, DB fallback)
  const answeredIds = await AnswerLogDao.getAnsweredQuestionIds(userId);

  // get a random question at this difficulty, or at any difficulty if none at level (e.g. DB has questions elsewhere)
  const question = await questionService.getRandomByDifficultyOrAny(difficulty, answeredIds);
  if (!question) {
    return { error: 'QUIZ_ENDED', reason: 'no_questions_at_level', sessionId: sid };
  }

  // return the question
  const choices = typeof question.choices === 'string' ? JSON.parse(question.choices) : question.choices;
  return {
    questionId: question.id,
    difficulty: question.difficulty,
    prompt: question.prompt,
    choices,
    sessionId: sid,
    stateVersion: state.stateVersion,
    currentScore: state.totalScore,
    currentStreak: effectiveStreak,
  };
}

/** Submit answer. Idempotent per (userId, questionId) — user is done with a question once answered in any session. */
async function submitAnswer(userId, sessionId, questionId, answer, stateVersion, answerIdempotencyKey) {
  if (sessionId && (await isSessionReplaced(userId, sessionId))) {
    return { error: 'SESSION_REPLACED', message: 'Logged in on another device. This session is no longer valid.' };
  }

  // check if the user has already answered this question in any session
  const existing = AnswerLogDao.findByUserQuestion(userId, questionId);
  if (existing) {
    const state = UserStateDao.findByUserId(userId);
    const quizEnded = (state?.consecutiveWrong ?? 0) >= maxConsecutiveWrong;
    return {
      idempotent: true,
      correct: existing.correct === 1,
      newDifficulty: state?.currentDifficulty ?? minDifficulty,
      newStreak: state?.streak ?? 0,
      scoreDelta: existing.scoreDelta,
      totalScore: state?.totalScore ?? 0,
      stateVersion: state?.stateVersion ?? 0,
      leaderboardRankScore: await LeaderboardDao.getScoreRank(userId),
      leaderboardRankStreak: await LeaderboardDao.getStreakRank(userId),
      ...(quizEnded && { quizEnded: true, reason: 'max_consecutive_wrong' }),
    };
  }

  const question = await questionService.getById(questionId);
  if (!question) {
    return { error: 'QUESTION_NOT_FOUND' };
  }

  // get the user state and check if the state version is correct
  const state = UserStateDao.getOrCreate(userId);
  if (stateVersion !== undefined && state.stateVersion !== stateVersion) {
    return { error: 'STATE_VERSION_MISMATCH', expectedVersion: state.stateVersion };
  }


  const correct = hashAnswer(answer) === question.correctAnswerHash;
  const difficulty = state.currentDifficulty;
  const streakBefore = UserStateDao.applyStreakDecay(state.streak, state.lastAnswerAt);
  const consecutiveWrongBefore = state.consecutiveWrong ?? 0;

  let newStreak, newDifficulty, scoreDelta, newConsecutiveWrong;

  if (correct) {
    newStreak = streakBefore + 1;
    const multiplier = Math.min(newStreak, streakCap);
    scoreDelta = baseScore * difficulty * multiplier;
    newDifficulty = Math.min(state.currentDifficulty + 1, maxDifficulty);
    newConsecutiveWrong = 0;
  } else {
    newStreak = 0;
    scoreDelta = 0;
    newDifficulty = Math.max(state.currentDifficulty - 1, minDifficulty);
    newConsecutiveWrong = consecutiveWrongBefore + 1;
  }

  const newMaxStreak = Math.max(state.maxStreak, newStreak);
  const newTotalScore = state.totalScore + scoreDelta;
  const now = new Date().toISOString();

  // create the answer log for submitted answer
  AnswerLogDao.create({
    userId,
    sessionId: sessionId || crypto.randomUUID(),
    questionId,
    answerIdempotencyKey: answerIdempotencyKey || crypto.randomUUID(),
    difficulty,
    answer,
    correct,
    scoreDelta,
    streakAtAnswer: streakBefore,
  });

  // update the user state for the submitted answer
  UserStateDao.updateAfterAnswer(userId, {
    currentDifficulty: newDifficulty,
    streak: newStreak,
    maxStreak: newMaxStreak,
    totalScore: newTotalScore,
    consecutiveWrong: newConsecutiveWrong,
    lastQuestionId: questionId,
    lastAnswerAt: now,
    stateVersion: state.stateVersion + 1,
  });

  // update leader board scores
  await LeaderboardDao.upsertScore(userId, newTotalScore);
  await LeaderboardDao.upsertStreak(userId, newMaxStreak);

  const quizEnded = newConsecutiveWrong >= maxConsecutiveWrong;
  return {
    correct,
    newDifficulty,
    newStreak,
    scoreDelta,
    totalScore: newTotalScore,
    stateVersion: state.stateVersion + 1,
    leaderboardRankScore: await LeaderboardDao.getScoreRank(userId),
    leaderboardRankStreak: await LeaderboardDao.getStreakRank(userId),
    ...(quizEnded && { quizEnded: true, reason: 'max_consecutive_wrong' }),
  };
}

module.exports = {
  getNextQuestion,
  submitAnswer,
  hashAnswer,
};
