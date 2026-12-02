export const DEFAULT_FILTERS = {
  service: 'all',
  from: '2026-10-01',
  to: '2026-10-30',
  search: ''
};

export const BRIEFING_DATE = '2026-10-30T12:00:00';

export const ERROR_RATE_THRESHOLDS = {
  warn: 0.005,
  bad: 0.01
};

export const TREND_DEADBAND = 0.0005;

export const CHART_MIN_CEILING = 0.01;

export const DEFAULT_SORT = {
  key: 'errorRate',
  direction: 'desc'
};
