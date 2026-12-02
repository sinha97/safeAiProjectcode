const integerFormatter = new Intl.NumberFormat('en-US');
const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0
});

export function formatCount(value) {
  return integerFormatter.format(value || 0);
}

export function formatCurrency(value) {
  return currencyFormatter.format(value || 0);
}

export function formatPercent(value, digits = 2) {
  return `${((value || 0) * 100).toFixed(digits)}%`;
}

export function formatLatency(value) {
  return value == null ? '—' : `${Math.round(value)} ms`;
}

export function formatShortDate(isoDate) {
  if (!isoDate) return '';
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });
}

export function formatLongDate(dateInput) {
  return new Date(dateInput).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
}

export function formatRangeLabel(from, to) {
  if (from && to) return `${formatShortDate(from)} – ${formatShortDate(to)}`;
  if (from) return `From ${formatShortDate(from)}`;
  if (to) return `Through ${formatShortDate(to)}`;
  return 'All dates';
}

export function formatPercentagePointDelta(change) {
  const prefix = change > 0.0005 ? '+' : '';
  return `${prefix}${(change * 100).toFixed(2)} pp`;
}
