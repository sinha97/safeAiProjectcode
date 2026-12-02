import React, { useMemo } from 'react';
import { ERROR_RATE_THRESHOLDS } from '../constants/dashboard.js';
import { formatPercent, formatShortDate } from '../utils/formatters.js';
import { buildDailyErrorSeries, computeChartScale } from '../utils/usageTransforms.js';

export default function DailyErrorChart({ rows }) {
  const days = useMemo(() => buildDailyErrorSeries(rows), [rows]);
  const scale = useMemo(() => computeChartScale(days), [days]);

  const labels = useMemo(() => {
    if (!days.length) return [];
    if (days.length === 1) return [days[0]];
    if (days.length === 2) return [days[0], days[1]];
    return [days[0], days[Math.floor((days.length - 1) / 2)], days.at(-1)];
  }, [days]);

  const peakDay = useMemo(
    () => days.reduce((peak, day) => (!peak || day.rate > peak.rate ? day : peak), null),
    [days]
  );

  return (
    <article className="panel trend-panel">
      <div className="panel-head">
        <div>
          <p className="eyebrow">SERVICE HEALTH</p>
          <h2>Daily error rate</h2>
        </div>
        <div className="legend">
          <span className="legend-line" aria-hidden="true" />
          <span>Error rate</span>
          <span className="legend-note">· daily</span>
        </div>
      </div>

      <figure className="chart-figure">
        <figcaption className="visually-hidden">
          {peakDay
            ? `Daily error rate across ${days.length} days. Peak error rate was ${formatPercent(peakDay.rate)} on ${formatShortDate(peakDay.date)}.`
            : 'No daily error rate observations for the current filters.'}
        </figcaption>

        {days.length ? (
          <div className="chart-wrap">
            <div className="y-labels" aria-hidden="true">
              {scale.ticks.map((tick) => (
                <span key={tick}>{formatPercent(tick, tick === 0 ? 0 : 1)}</span>
              ))}
            </div>
            <div className="chart">
              <div className="chart-grid" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
              <div className="chart-bars">
                {days.map((day) => {
                  const heightPercent = Math.max(2, Math.min(100, (day.rate / scale.ceiling) * 100));
                  const isHigh = day.rate > ERROR_RATE_THRESHOLDS.bad;
                  const label = `${formatShortDate(day.date)} · ${formatPercent(day.rate)}`;

                  return (
                    <div
                      key={day.date}
                      className={`bar ${isHigh ? 'high' : ''}`}
                      style={{ height: `${heightPercent}%` }}
                      data-tooltip={label}
                      title={label}
                      aria-label={label}
                    />
                  );
                })}
              </div>
              <div className="x-labels" aria-hidden="true">
                {labels.map((day, index) => (
                  <span key={`${day.date}-${index}`}>{formatShortDate(day.date)}</span>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="chart-empty">No daily observations match the selected filters.</div>
        )}
      </figure>
    </article>
  );
}
