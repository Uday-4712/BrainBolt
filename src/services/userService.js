/**
 * BrainBolt - User service
 * Handles cache (get/set/del) at service layer. DAO is pure DB.
 */

const UserDao = require('../dao/UserDao');
const redis = require('../redis');
const config = require('../config');

const CACHE_TTL = config.redis.ttl.user;

const KEYS = {
  user: (id) => `user:${id}`,
};

async function getById(userId) {
  const cached = await redis.get(KEYS.user(userId));
  if (cached) return cached;

  const row = UserDao.findById(userId);
  if (row) await redis.set(KEYS.user(userId), row, CACHE_TTL);
  return row;
}

function create(userId) {
  UserDao.create(userId);
  redis.del(KEYS.user(userId)).catch(() => {});
}

async function exists(userId) {
  return !!(await getById(userId));
}

module.exports = {
  getById,
  create,
  exists,
};
