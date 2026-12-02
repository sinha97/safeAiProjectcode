const mongoose = require('mongoose');
const { getUsage } = require('../services/usageService');

async function health(_req, res) {
  try {
    await mongoose.connection.db.admin().ping();
    res.json({ status: 'ok', database: 'connected' });
  } catch {
    res.status(503).json({ status: 'error', database: 'disconnected' });
  }
}

async function listUsage(req, res, next) {
  try {
    const result = await getUsage({
      service: String(req.query.service || ''),
      from: String(req.query.from || ''),
      to: String(req.query.to || ''),
      search: String(req.query.q || '').trim()
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = { health, listUsage };
