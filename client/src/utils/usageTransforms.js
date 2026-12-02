import {
  CHART_MIN_CEILING,
  ERROR_RATE_THRESHOLDS,
  TREND_DEADBAND
} from '../constants/dashboard.js';

export function buildDailyErrorSeries(rows) {
  const grouped = new Map();
  for (const row of rows) {
    const current = grouped.get(row.date) || { requests: 0, errors: 0 };
    current.requests += row.requests;
    current.errors += row.errors;
    grouped.set(row.date, current);
  }

  return [...grouped.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, totals]) => ({
      date,
      requests: totals.requests,
      errors: totals.errors,
      rate: totals.requests ? totals.errors / totals.requests : 0
    }));
}

export function computeChartScale(days, minCeiling = CHART_MIN_CEILING) {
  const maxRate = days.reduce((peak, day) => Math.max(peak, day.rate), 0);
  if (maxRate <= minCeiling) {
    return {
      ceiling: minCeiling,
      ticks: [minCeiling, minCeiling / 2, 0]
    };
  }

  // Round up to the next 0.5 percentage-point step so spikes stay legible without clipping.
  const step = 0.005;
  const ceiling = Math.ceil(maxRate / step) * step;
  return {
    ceiling,
    ticks: [ceiling, ceiling / 2, 0]
  };
}

export function buildServiceSparklineSeries(rows, serviceName) {
  const grouped = new Map();
  for (const row of rows) {
    if (row.service !== serviceName) continue;
    const current = grouped.get(row.date) || { requests: 0, errors: 0 };
    current.requests += row.requests;
    current.errors += row.errors;
    grouped.set(row.date, current);
  }

  return [...grouped.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, totals]) => (totals.requests ? totals.errors / totals.requests : 0));
}

export function getErrorSeverity(errorRate) {
  if (errorRate >= ERROR_RATE_THRESHOLDS.bad) return 'bad';
  if (errorRate >= ERROR_RATE_THRESHOLDS.warn) return 'warn';
  return 'good';
}

export function getTrendDirection(errorRateChange) {
  if (errorRateChange > TREND_DEADBAND) return 'up';
  if (errorRateChange < -TREND_DEADBAND) return 'down';
  return 'flat';
}

export function sortServices(services, sortKey, sortDirection) {
  const factor = sortDirection === 'asc' ? 1 : -1;
  return [...services].sort((a, b) => {
    if (sortKey === 'service') {
      return a.service.localeCompare(b.service) * factor;
    }

    const left = a[sortKey];
    const right = b[sortKey];
    if (left == null && right == null) return a.service.localeCompare(b.service);
    if (left == null) return 1;
    if (right == null) return -1;
    if (left === right) return a.service.localeCompare(b.service);
    return (left - right) * factor;
  });
}
