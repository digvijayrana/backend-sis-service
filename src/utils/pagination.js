function getPagination(req) {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const size = Math.max(parseInt(req.query.size, 10) || 20, 1);
  const offset = (page - 1) * size;
  return { page, size, offset };
}

module.exports = { getPagination };
