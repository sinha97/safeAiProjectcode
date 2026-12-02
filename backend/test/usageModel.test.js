const test = require('node:test');
const assert = require('node:assert/strict');
const Usage = require('../src/models/Usage');

test('usage model validates telemetry fields and derives an error rate', () => {
  const row = new Usage({
    date: '2026-10-01', service: 'Auth-API', region: 'ap-south-1',
    requests: 1000, errors: 5, p95_ms: 80, cost_usd: 2.5
  });
  assert.equal(row.service, 'auth-api');
  assert.equal(row.errorRate, 0.005);
  assert.equal(row.collection.collectionName, 'daily_usage');
  assert.equal(Usage.schema.indexes().some(([keys, options]) => keys.date === 1 && keys.service === 1 && keys.region === 1 && options.unique), true);
  assert.equal(row.validateSync(), undefined);
});
