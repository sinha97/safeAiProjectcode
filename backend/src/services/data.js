function cleanRows(input) {
  const records = new Map();
  for (const raw of input) {
    const row = {
      ...raw,
      date: String(raw.date || '').trim(),
      service: String(raw.service || '').trim().toLowerCase(),
      region: String(raw.region || '').trim()
    };
    const key = `${row.date}|${row.service}|${row.region}`;
    if (typeof row.p95_ms !== 'number' || !Number.isFinite(row.p95_ms) || row.p95_ms < 0) row.p95_ms = null;
    if (typeof row.cost_usd !== 'number' || !Number.isFinite(row.cost_usd) || row.cost_usd < 0) row.cost_usd = null;
    const cleanedFingerprint = JSON.stringify(row);
    if (!records.has(key)) {
      records.set(key, { row, fingerprints: new Set([cleanedFingerprint]) });
      continue;
    }
    const record = records.get(key);
    if (record.fingerprints.has(cleanedFingerprint)) continue;
    record.fingerprints.add(cleanedFingerprint);
    // Distinct rows that collapse to one normalized service/day are additive for
    // counts and spend. Their separate p95 values cannot be combined reliably.
    record.row.requests += row.requests;
    record.row.errors += row.errors;
    record.row.cost_usd = record.row.cost_usd === null || row.cost_usd === null
      ? null
      : record.row.cost_usd + row.cost_usd;
    record.row.p95_ms = null;
  }
  const rows = [...records.values()].map(record => record.row);
  return rows.sort((a, b) => a.date.localeCompare(b.date) || a.service.localeCompare(b.service));
}

function roundCurrency(value) {
  return Math.round(value * 100) / 100;
}

function summarize(rows) {
  const requests = rows.reduce((sum, row) => sum + row.requests, 0);
  const errors = rows.reduce((sum, row) => sum + row.errors, 0);
  const costs = rows.filter(row => row.cost_usd !== null).map(row => row.cost_usd);
  const latencies = rows.filter(row => row.p95_ms !== null).map(row => row.p95_ms).sort((a, b) => a - b);
  const median = latencies.length ? (latencies[Math.floor((latencies.length - 1) / 2)] + latencies[Math.ceil((latencies.length - 1) / 2)]) / 2 : null;
  const byService = new Map();
  for (const row of rows) {
    if (!byService.has(row.service)) {
      byService.set(row.service, {
        service: row.service,
        requests: 0,
        errors: 0,
        spend: 0,
        spendDays: 0,
        latencies: [],
        dailyTotals: new Map()
      });
    }
    const item = byService.get(row.service);
    item.requests += row.requests;
    item.errors += row.errors;
    if (row.cost_usd !== null) {
      item.spend += row.cost_usd;
      item.spendDays++;
    }
    if (row.p95_ms !== null) item.latencies.push(row.p95_ms);

    const day = item.dailyTotals.get(row.date) || { requests: 0, errors: 0 };
    day.requests += row.requests;
    day.errors += row.errors;
    item.dailyTotals.set(row.date, day);
  }
  const services = [...byService.values()].map(item => {
    const values = item.latencies.sort((a, b) => a - b);
    const p95 = values.length ? (values[Math.floor((values.length - 1) / 2)] + values[Math.ceil((values.length - 1) / 2)]) / 2 : null;
    const daily = [...item.dailyTotals.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, totals]) => [date, totals.requests ? totals.errors / totals.requests : 0]);
    const split = Math.floor(daily.length / 2);
    const mean = points => points.length ? points.reduce((s, x) => s + x[1], 0) / points.length : 0;
    const change = daily.length >= 4 ? mean(daily.slice(split)) - mean(daily.slice(0, split)) : 0;
    return {
      service: item.service,
      requests: item.requests,
      errors: item.errors,
      errorRate: item.requests ? item.errors / item.requests : 0,
      spend: roundCurrency(item.spend),
      spendDays: item.spendDays,
      p95,
      errorRateChange: change
    };
  });
  const watch = services.filter(s => s.errorRateChange > 0.001).sort((a, b) => b.errorRateChange - a.errorRateChange)[0] || null;
  return {
    requests,
    errors,
    errorRate: requests ? errors / requests : 0,
    spend: roundCurrency(costs.reduce((sum, value) => sum + value, 0)),
    costDays: costs.length,
    medianP95: median,
    services,
    watch
  };
}

module.exports = { cleanRows, summarize };
