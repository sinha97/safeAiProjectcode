import React from 'react';
import { ERROR_RATE_THRESHOLDS } from '../constants/dashboard.js';
import {
  formatCount,
  formatCurrency,
  formatLatency,
  formatPercent
} from '../utils/formatters.js';

export default function KpiStrip({ data, uniqueDays }) {
  const summary = data?.summary;
  const totalRows = data?.rows.length || 0;
  const isAboveThreshold = Boolean(summary && summary.errorRate >= ERROR_RATE_THRESHOLDS.warn);
  const costNote =
    summary && totalRows && summary.costDays < totalRows
      ? `${summary.costDays} of ${totalRows} observed cost entries`
      : 'Observed cost entries only';

  return (
    <section className="kpis" aria-label="Usage summary">
      <article className="kpi">
        <div className="kpi-label">REQUESTS</div>
        <div className="kpi-main">
          <strong>{formatCount(summary?.requests)}</strong>
          <span className="kpi-tag">{uniqueDays} DAYS</span>
        </div>
        <div className="kpi-foot">
          <span className="foot-mark" aria-hidden="true">↗</span>
          <span>
            Across <b>{summary?.services.length || 0}</b> services
          </span>
        </div>
      </article>

      <article className="kpi">
        <div className="kpi-label">ERROR RATE</div>
        <div className="kpi-main">
          <strong>{summary ? formatPercent(summary.errorRate) : '—'}</strong>
          <span className={`kpi-tag health-tag ${isAboveThreshold ? 'is-warn' : ''}`}>
            <i aria-hidden="true" />
            {isAboveThreshold ? 'ELEVATED' : 'HEALTH'}
          </span>
        </div>
        <div className="kpi-foot">
          <span className={`status-dot ${isAboveThreshold ? 'amber' : ''}`} aria-hidden="true" />
          <span>
            {summary && !isAboveThreshold
              ? 'Within the 0.50% watch threshold'
              : 'Review services above the 0.50% watch threshold'}
          </span>
        </div>
      </article>

      <article className="kpi">
        <div className="kpi-label">INFRASTRUCTURE SPEND</div>
        <div className="kpi-main">
          <strong>{summary ? formatCurrency(summary.spend) : '—'}</strong>
          <span className="kpi-tag">USD</span>
        </div>
        <div className="kpi-foot">
          <span className="foot-mark" aria-hidden="true">$</span>
          <span>{costNote}</span>
        </div>
      </article>

      <article className="kpi">
        <div className="kpi-label">MEDIAN P95 LATENCY</div>
        <div className="kpi-main">
          <strong>
            {summary?.medianP95 == null ? '—' : Math.round(summary.medianP95)}
          </strong>
          <span className="kpi-tag">MS</span>
        </div>
        <div className="kpi-foot">
          <span className="foot-mark" aria-hidden="true">◷</span>
          <span>
            {summary?.medianP95 == null
              ? 'No p95 readings in view'
              : `Observed daily p95 (${formatLatency(summary.medianP95)})`}
          </span>
        </div>
      </article>
    </section>
  );
}
