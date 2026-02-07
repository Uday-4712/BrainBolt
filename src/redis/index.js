/**
 * BrainBolt - Redis client
 * Handles get, set, del, delPattern. Optional: falls back to cache miss if unavailable.
 */

const Redis = require('ioredis');
const config = require('../config');

let redis = null;
let connected = false;

const KEY_PREFIX = 'brainbolt:';

async function init() {
  if (!config.redis.enabled) return;
  try {
    redis = new Redis(config.redis.url, {
      maxRetriesPerRequest: 0,
      retryStrategy: () => null,
      lazyConnect: true,
      connectTimeout: 3000,
    });
    redis.on('error', (err) => console.warn('Redis error:', err.message));
    await redis.connect();
    connected = true;
  } catch (err) {
    console.warn('Redis not available, using DB only:', err.message);
    if (redis) {
      try {
        redis.disconnect();
      } catch (_) {}
      redis = null;
    }
  }
}

function isConnected() {
  return connected && redis?.status === 'ready';
}

async function get(key) {
  if (!isConnected()) return null;
  try {
    const val = await redis.get(KEY_PREFIX + key);
    return val ? JSON.parse(val) : null;
  } catch {
    return null;
  }
}

async function set(key, value, ttlSeconds) {
  if (!isConnected()) return;
  try {
    await redis.set(KEY_PREFIX + key, JSON.stringify(value), 'EX', ttlSeconds);
  } catch (err) {
    console.warn('Redis set failed:', err.message);
  }
}

async function del(key) {
  if (!isConnected()) return;
  try {
    await redis.del(KEY_PREFIX + key);
  } catch (err) {
    console.warn('Redis del failed:', err.message);
  }
}

async function delPattern(pattern) {
  if (!isConnected()) return;
  try {
    const keys = await redis.keys(KEY_PREFIX + pattern);
    if (keys.length > 0) await redis.del(...keys);
  } catch (err) {
    console.warn('Redis delPattern failed:', err.message);
  }
}

// --- Sorted set helpers for leaderboard (O(log N) add/rank/top) ---
function _key(key) {
  return KEY_PREFIX + key;
}

/** Add/update member score. Returns 1 if new, 0 if updated. */
async function zadd(key, score, member) {
  if (!isConnected()) return 0;
  try {
    return await redis.zadd(_key(key), score, String(member));
  } catch (err) {
    console.warn('Redis zadd failed:', err.message);
    return 0;
  }
}

/** 0-based rank (highest score = 0). Returns null if not found or error. */
async function zrevrank(key, member) {
  if (!isConnected()) return null;
  try {
    const r = await redis.zrevrank(_key(key), String(member));
    return r === null || r === undefined ? null : r;
  } catch (err) {
    console.warn('Redis zrevrank failed:', err.message);
    return null;
  }
}

/** Top entries: start/stop 0-based; withScores true => [member, score, member, score, ...]. */
async function zrevrange(key, start, stop, withScores = false) {
  if (!isConnected()) return [];
  try {
    const args = [_key(key), start, stop];
    if (withScores) args.push('WITHSCORES');
    const raw = await redis.zrevrange(...args);
    if (!withScores) return raw;
    const out = [];
    for (let i = 0; i < raw.length; i += 2) out.push({ member: raw[i], score: Number(raw[i + 1]) });
    return out;
  } catch (err) {
    console.warn('Redis zrevrange failed:', err.message);
    return [];
  }
}

/** Number of members in the sorted set. */
async function zcard(key) {
  if (!isConnected()) return 0;
  try {
    return await redis.zcard(_key(key));
  } catch (err) {
    console.warn('Redis zcard failed:', err.message);
    return 0;
  }
}

// --- Set helpers (e.g. answered question IDs per user) ---

function _skey(key) {
  return KEY_PREFIX + key;
}

/** True if key exists. */
async function exists(key) {
  if (!isConnected()) return false;
  try {
    return (await redis.exists(_skey(key))) === 1;
  } catch (err) {
    console.warn('Redis exists failed:', err.message);
    return false;
  }
}

/** Add one or more members to a set. Returns number of new members added. */
async function sadd(key, ...members) {
  if (!isConnected()) return 0;
  if (members.length === 0) return 0;
  try {
    return await redis.sadd(_skey(key), ...members.map(String));
  } catch (err) {
    console.warn('Redis sadd failed:', err.message);
    return 0;
  }
}

/** Return all members of a set. */
async function smembers(key) {
  if (!isConnected()) return [];
  try {
    const raw = await redis.smembers(_skey(key));
    return raw || [];
  } catch (err) {
    console.warn('Redis smembers failed:', err.message);
    return [];
  }
}

async function close() {
  if (redis) {
    await redis.quit();
    redis = null;
    connected = false;
  }
}

module.exports = {
  init,
  isConnected,
  get,
  set,
  del,
  delPattern,
  zadd,
  zrevrank,
  zrevrange,
  zcard,
  exists,
  sadd,
  smembers,
  close,
};
