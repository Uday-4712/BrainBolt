/**
 * BrainBolt - Express application
 * Wire up middleware and routes (stateless app servers as per requirements).
 */

const express = require('express');
const routes = require('./routes');
const rateLimiter = require('./middleware/rateLimit');

const app = express();

// Body parsing for POST /v1/quiz/answer etc.
app.use(express.json());

// Rate limit: 100 requests/min per user (or per IP if no userId)
app.use('/v1', rateLimiter, routes);

// Health check (for Docker/load balancers)
app.get('/health', (req, res) => {
  let dbStatus = 'unknown';
  try {
    const { getDb } = require('./db');
    getDb();
    dbStatus = 'ok';
  } catch {
    dbStatus = 'not_initialized';
  }
  let redisStatus = 'disabled';
  try {
    const redis = require('./redis');
    redisStatus = redis.isConnected() ? 'ok' : 'disabled';
  } catch {
    redisStatus = 'not_initialized';
  }
  res.json({
    status: 'ok',
    service: 'brainbolt-quiz',
    db: dbStatus,
    redis: redisStatus,
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal Server Error' });
});

module.exports = app;
