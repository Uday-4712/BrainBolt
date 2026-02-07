/**
 * BrainBolt - Pagination helper
 */

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

function parsePagination(req) {
  const limit = Math.min(parseInt(req.query.limit, 10) || DEFAULT_LIMIT, MAX_LIMIT);
  const offset = Math.max(0, parseInt(req.query.offset, 10) || 0);
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const effectiveOffset = offset > 0 ? offset : (page - 1) * limit;
  return { limit, offset: effectiveOffset };
}

module.exports = {
  parsePagination,
  DEFAULT_LIMIT,
  MAX_LIMIT,
};
