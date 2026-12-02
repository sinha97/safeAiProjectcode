import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDailyErrorSeries,
  buildServiceSparklineSeries,
  computeChartScale,
  getErrorSeverity,
  getTrendDirection,
  sortServices
} from '../src/utils/usageTransforms.js';
import {
  formatLatency,
  formatPercentagePointDelta,
  formatRangeLabel
} from '../src/utils/formatters.js';

test('buildDailyErrorSeries groups rows by date and computes volume-weighted error rate', () => {
  const series = buildDailyErrorSeries([
    { date: '2026-10-02', service: 'auth-api', requests: 100, errors: 2 },
    { date: '2026-10-01', service: 'auth-api', requests: 100, errors: 1 },
    { date: '2026-10-01', service: 'search', requests: 300, errors: 3 }
  ]);
  assert.deepEqual(series, [
    { date: '2026-10-01', requests: 400, errors: 4, rate: 0.01 },
    { date: '2026-10-02', requests: 100, errors: 2, rate: 0.02 }
  ]);
});

test('computeChartScale keeps 1.0% floor for healthy days and expands for spikes', () => {
  assert.deepEqual(computeChartScale([{ rate: 0.004 }]), {
    ceiling: 0.01,
    ticks: [0.01, 0.005, 0]
  });

  const elevated = computeChartScale([{ rate: 0.0358 }]);
  assert.equal(elevated.ceiling, 0.04);
  assert.deepEqual(elevated.ticks, [0.04, 0.02, 0]);
});

test('buildServiceSparklineSeries aggregates same-day rows and sorts chronologically', () => {
  const values = buildServiceSparklineSeries([
    { date: '2026-10-02', service: 'search', requests: 100, errors: 5 },
    { date: '2026-10-01', service: 'search', requests: 50, errors: 1 },
    { date: '2026-10-01', service: 'search', requests: 50, errors: 3 },
    { date: '2026-10-01', service: 'auth-api', requests: 100, errors: 50 }
  ], 'search');

  assert.deepEqual(values, [0.04, 0.05]);
});

test('sortServices places unavailable null metrics last regardless of direction', () => {
  const items = [
    { service: 'b', p95: null, errorRate: 0.01 },
    { service: 'a', p95: 120, errorRate: 0.02 },
    { service: 'c', p95: 45, errorRate: 0.002 }
  ];

  assert.deepEqual(
    sortServices(items, 'p95', 'asc').map((item) => item.service),
    ['c', 'a', 'b']
  );
  assert.deepEqual(
    sortServices(items, 'p95', 'desc').map((item) => item.service),
    ['a', 'c', 'b']
  );
});

test('severity, trend, and formatter helpers handle edge values cleanly', () => {
  assert.equal(getErrorSeverity(0.01), 'bad');
  assert.equal(getErrorSeverity(0.006), 'warn');
  assert.equal(getErrorSeverity(0.002), 'good');
  assert.equal(getTrendDirection(0.001), 'up');
  assert.equal(getTrendDirection(-0.001), 'down');
  assert.equal(getTrendDirection(0.0001), 'flat');
  assert.equal(formatLatency(null), '—');
  assert.equal(formatLatency(156.6), '157 ms');
  assert.equal(formatPercentagePointDelta(0.0101), '+1.01 pp');
  assert.equal(formatRangeLabel('', ''), 'All dates');
});
