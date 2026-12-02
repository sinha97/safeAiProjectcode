const test = require('node:test');
const assert = require('node:assert/strict');
const { cleanRows, summarize } = require('../src/services/data');

test('normalizes labels, drops exact duplicates and combines distinct same-day service rows', () => {
  const rows = cleanRows([
    { date: '2026-10-01', service: 'Payments-API', region: 'ap-south-1', requests: 10, errors: 1, p95_ms: 20, cost_usd: 4 },
    { date: '2026-10-01', service: 'payments-api', region: 'ap-south-1', requests: 10, errors: 1, p95_ms: 20, cost_usd: 4 },
    { date: '2026-10-01', service: 'PAYMENTS-api', region: 'ap-south-1', requests: 30, errors: 3, p95_ms: null, cost_usd: -4 }
  ]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].service, 'payments-api');
  assert.equal(rows[0].requests, 40);
  assert.equal(rows[0].errors, 4);
  assert.equal(rows[0].p95_ms, null);
  assert.equal(rows[0].cost_usd, null);
});

test('calculates a volume-weighted error rate and excludes unavailable costs', () => {
  const result = summarize([
    { date: '2026-10-01', service: 'a', requests: 100, errors: 1, p95_ms: 20, cost_usd: 2.15 },
    { date: '2026-10-01', service: 'b', requests: 10, errors: 2, p95_ms: null, cost_usd: null }
  ]);
  assert.equal(result.errorRate, 3 / 110);
  assert.equal(result.spend, 2.15);
  assert.equal(result.medianP95, 20);
});

test('aggregates multiple regions on the same day when computing half-period watch trends', () => {
  const rows = [
    { date: '2026-10-01', service: 'search', region: 'us-east-1', requests: 100, errors: 1, p95_ms: 100, cost_usd: 1 },
    { date: '2026-10-01', service: 'search', region: 'eu-west-1', requests: 100, errors: 1, p95_ms: 110, cost_usd: 1 },
    { date: '2026-10-02', service: 'search', region: 'us-east-1', requests: 100, errors: 1, p95_ms: 100, cost_usd: 1 },
    { date: '2026-10-03', service: 'search', region: 'us-east-1', requests: 100, errors: 3, p95_ms: 120, cost_usd: 1 },
    { date: '2026-10-04', service: 'search', region: 'us-east-1', requests: 100, errors: 3, p95_ms: 120, cost_usd: 1 }
  ];
  const result = summarize(rows);
  assert.equal(result.watch?.service, 'search');
  assert.ok(Math.abs(result.watch.errorRateChange - 0.02) < 1e-9);
});
