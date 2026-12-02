function errorHandler(error, _req, res, _next) {
  console.error(error);
  res.status(500).json({ error: 'Could not load service usage data' });
}

module.exports = errorHandler;
