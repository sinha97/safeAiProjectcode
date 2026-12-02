const mongoose = require('mongoose');
const { ensureBackendReady } = require('../backend/src/services/runtime');

module.exports = async function handler(_req, res) {
  try {
    const runtime = await ensureBackendReady();
    if (runtime.mode === 'bundled-json') {
      return res.status(200).json({ status: 'ok', database: 'bundled-json' });
    }
    await mongoose.connection.db.admin().ping();
    return res.status(200).json({ status: 'ok', database: 'connected' });
  } catch (error) {
    console.error('Health check failed:', error);
    return res.status(503).json({ status: 'error', database: 'disconnected' });
  }
};
