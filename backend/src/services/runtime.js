const { connectDatabase } = require('../config/database');
const { cleanRows } = require('./data');
const { seedUsage } = require('./usageService');
const sourceRows = require('../../data/service-usage.json');

let seedPromise = null;
let cachedCleanedRows = null;

function getCleanedSourceRows() {
  if (!cachedCleanedRows) {
    cachedCleanedRows = cleanRows(sourceRows);
  }
  return cachedCleanedRows;
}

async function ensureBackendReady() {
  // In serverless deployments without MONGODB_URI, serve cleaned bundled data directly
  // instead of attempting to download/start a local MongoMemoryServer binary at runtime.
  if (process.env.VERCEL && !process.env.MONGODB_URI) {
    return { mode: 'bundled-json', rows: getCleanedSourceRows() };
  }

  await connectDatabase();
  if (!seedPromise) {
    seedPromise = seedUsage(sourceRows).catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  await seedPromise;
  return { mode: 'mongodb' };
}

module.exports = { ensureBackendReady, getCleanedSourceRows };
