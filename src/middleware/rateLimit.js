/**
 * BrainBolt - Rate limiter: 100 requests per minute per user
 */

const rateLimit = require('express-rate-limit');

function getRateLimitKey(req) {
  const userId = req.query.userId || req.body?.userId;
  if (userId) return `user:${String(userId)}`;
  const ip = req.ip || req.socket?.remoteAddress || req.connection?.remoteAddress || 'unknown';
  return `ip:${ip}`;
}

const rateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: { error: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: getRateLimitKey,
  validate: { keyGeneratorIpFallback: false },
});

module.exports = rateLimiter;
