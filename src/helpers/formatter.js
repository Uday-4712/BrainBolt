/**
 * BrainBolt - Response formatter
 */

function success(res, data, statusCode = 200) {
  return res.status(statusCode).json(data);
}

function error(res, message, statusCode = 400, extra = {}) {
  return res.status(statusCode).json({ error: message, ...extra });
}

module.exports = {
  success,
  error,
};
