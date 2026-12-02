const { ensureBackendReady } = require('../backend/src/services/runtime');
const { filterCleanedRows, getUsage } = require('../backend/src/services/usageService');

function readFilters(req) {
  if (req.query && Object.keys(req.query).length > 0) {
    return {
      service: String(req.query.service || ''),
      from: String(req.query.from || ''),
      to: String(req.query.to || ''),
      search: String(req.query.q || '').trim()
    };
  }

  const url = new URL(req.url || '/api/usage', 'http://localhost');
  return {
    service: String(url.searchParams.get('service') || ''),
    from: String(url.searchParams.get('from') || ''),
    to: String(url.searchParams.get('to') || ''),
    search: String(url.searchParams.get('q') || '').trim()
  };
}

module.exports = async function handler(req, res) {
  if (req.method && req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const filters = readFilters(req);
    const runtime = await ensureBackendReady();
    if (runtime.mode === 'bundled-json') {
      return res.status(200).json(filterCleanedRows(runtime.rows, filters));
    }

    const result = await getUsage(filters);
    return res.status(200).json(result);
  } catch (error) {
    console.error('Usage API failed:', error);
    return res.status(500).json({ error: 'Could not load service usage data' });
  }
};
