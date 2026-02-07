/**
 * BrainBolt - Configuration
 * Central config for the quiz service.
 */

const path = require('path');

const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  env: process.env.NODE_ENV || 'development',
  database: {
    path: process.env.DATABASE_PATH || path.join(process.cwd(), 'data', 'brainbolt.db'),
  },
  quiz: {
    minDifficulty: 1,
    maxDifficulty: 50,
    streakCap: 5,
    baseScore: 10,
    maxConsecutiveWrong: process.env.MAX_CONSECUTIVE_WRONG || 5,
  },
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
    enabled: process.env.REDIS_ENABLED !== 'false',
    ttl: {
      question: parseInt(process.env.REDIS_TTL_QUESTION || '3600', 10),
      questionsByDifficulty: parseInt(process.env.REDIS_TTL_QUESTIONS || '3600', 10),
      user: parseInt(process.env.REDIS_TTL_USER || '3600', 10),
      /** Active quiz session per user (single-device). Logging in on new device invalidates previous. */
      session: parseInt(process.env.REDIS_TTL_SESSION || '86400', 10), // 24h
    },
  },
};

module.exports = config;
