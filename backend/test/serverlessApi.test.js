const test = require('node:test');
const assert = require('node:assert/strict');
const healthHandler = require('../../api/health');
const usageHandler = require('../../api/usage');
const { filterCleanedRows } = require('../src/services/usageService');

function createMockResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    }
  };
}

test('filterCleanedRows filters by service, date range, and search while preserving full service list', () => {
  const rows = [
    { date: '2026-10-01', service: 'search', region: 'ap-southeast-1', requests: 100, errors: 2, p95_ms: 200, cost_usd: 10 },
    { date: '2026-10-05', service: 'reports', region: 'eu-west-1', requests: 50, errors: 1, p95_ms: 900, cost_usd: 5 }
  ];

  const result = filterCleanedRows(rows, {
    service: 'reports',
    from: '2026-10-02',
    to: '2026-10-10',
    search: 'eu-west'
  });

  assert.equal(result.rows.length, 1);
  assert.equal(result.rows[0].service, 'reports');
  assert.deepEqual(result.services, ['reports', 'search']);
  assert.equal(result.summary.requests, 50);
});

test('serverless handlers serve bundled dataset cleanly on Vercel when MONGODB_URI is unset', async () => {
  const previousVercel = process.env.VERCEL;
  const previousUri = process.env.MONGODB_URI;
  process.env.VERCEL = '1';
  delete process.env.MONGODB_URI;

  try {
    const healthRes = createMockResponse();
    await healthHandler({ method: 'GET' }, healthRes);
    assert.equal(healthRes.statusCode, 200);
    assert.deepEqual(healthRes.body, { status: 'ok', database: 'bundled-json' });

    const usageRes = createMockResponse();
    await usageHandler({ method: 'GET', url: '/api/usage?service=search&from=2026-10-01&to=2026-10-30' }, usageRes);
    assert.equal(usageRes.statusCode, 200);
    assert.equal(usageRes.body.rows.length, 30);
    assert.equal(usageRes.body.services.length, 8);
    assert.equal(usageRes.body.summary.watch.service, 'search');
  } finally {
    if (previousVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = previousVercel;
    if (previousUri !== undefined) process.env.MONGODB_URI = previousUri;
  }
});
