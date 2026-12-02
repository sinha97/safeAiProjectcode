import React, { useMemo, useState } from 'react';
import { DEFAULT_SORT } from '../constants/dashboard.js';
import {
  formatCount,
  formatCurrency,
  formatLatency,
  formatPercent,
  formatPercentagePointDelta
} from '../utils/formatters.js';
import {
  buildServiceSparklineSeries,
  getErrorSeverity,
  getTrendDirection,
  sortServices
} from '../utils/usageTransforms.js';
import Sparkline from './Sparkline.jsx';

const COLUMNS = [
  { key: 'service', label: 'SERVICE', defaultDirection: 'asc' },
  { key: 'requests', label: 'REQUESTS', defaultDirection: 'desc' },
  { key: 'errorRate', label: 'ERROR RATE', defaultDirection: 'desc' },
  { key: 'p95', label: 'MEDIAN P95', defaultDirection: 'desc' },
  { key: 'spend', label: 'SPEND', defaultDirection: 'desc' },
  { key: 'errorRateChange', label: 'HALF-PERIOD Δ', defaultDirection: 'desc' }
];

export default function ServiceTable({ services, rows, activeService, onSelectService }) {
  const [sort, setSort] = useState(DEFAULT_SORT);

  const sorted = useMemo(
    () => sortServices(services, sort.key, sort.direction),
    [services, sort.key, sort.direction]
  );

  const activeColumn = COLUMNS.find((col) => col.key === sort.key);

  function handleSort(column) {
    setSort((prev) => {
      if (prev.key === column.key) {
        return {
          key: column.key,
          direction: prev.direction === 'asc' ? 'desc' : 'asc'
        };
      }
      return { key: column.key, direction: column.defaultDirection };
    });
  }

  return (
    <section className="panel table-panel" aria-labelledby="service-table-heading">
      <div className="table-head">
        <div>
          <p className="eyebrow">SERVICE BREAKDOWN</p>
          <h2 id="service-table-heading">Where to focus</h2>
        </div>
        <div className="table-meta">
          <span className="table-dot" aria-hidden="true" />
          <span>
            {sorted.length} service{sorted.length === 1 ? '' : 's'}
          </span>
          <span className="divider" aria-hidden="true">·</span>
          <span>Sorted by {activeColumn?.label.toLowerCase()}</span>
        </div>
      </div>

      <div
        className="table-scroll"
        tabIndex={0}
        role="region"
        aria-labelledby="service-table-heading"
      >
        <table>
          <caption className="visually-hidden">
            Service usage breakdown sorted by {activeColumn?.label.toLowerCase()} ({sort.direction === 'asc' ? 'ascending' : 'descending'})
          </caption>
          <thead>
            <tr>
              {COLUMNS.map((column) => {
                const isSorted = sort.key === column.key;
                const ariaSort = isSorted
                  ? sort.direction === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : 'none';

                return (
                  <th key={column.key} scope="col" aria-sort={ariaSort}>
                    <button
                      type="button"
                      className={`sort-button ${isSorted ? 'is-active' : ''}`}
                      onClick={() => handleSort(column)}
                    >
                      <span>{column.label}</span>
                      <span className="sort" aria-hidden="true">
                        {isSorted ? (sort.direction === 'asc' ? '↑' : '↓') : '↕'}
                      </span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sorted.length ? (
              sorted.map((item) => {
                const severity = getErrorSeverity(item.errorRate);
                const trendDirection = getTrendDirection(item.errorRateChange);
                const trendText = formatPercentagePointDelta(item.errorRateChange);
                const series = buildServiceSparklineSeries(rows, item.service);
                const isSelected = activeService === item.service;

                return (
                  <tr key={item.service} className={isSelected ? 'is-selected' : undefined}>
                    <th scope="row">
                      <button
                        type="button"
                        className="service-name-button"
                        onClick={() => onSelectService(isSelected ? 'all' : item.service)}
                        aria-pressed={isSelected}
                      >
                        <span className={`service-icon ${severity}`} aria-hidden="true">
                          {item.service.slice(0, 1).toUpperCase()}
                        </span>
                        <span>{item.service}</span>
                      </button>
                    </th>
                    <td className="numeric">{formatCount(item.requests)}</td>
                    <td>
                      <div className="rate">
                        <span className={`rate-pill ${severity}`}>{formatPercent(item.errorRate)}</span>
                        <span className="mini-meter" aria-hidden="true">
                          <i
                            className={severity}
                            style={{ width: `${Math.min(100, (item.errorRate / 0.02) * 100)}%` }}
                          />
                        </span>
                      </div>
                    </td>
                    <td className="numeric">{formatLatency(item.p95)}</td>
                    <td className="numeric">
                      {item.spendDays ? formatCurrency(item.spend) : '—'}
                    </td>
                    <td>
                      <div className={`trend ${trendDirection}`}>
                        <Sparkline values={series} />
                        <span className="trend-label">{trendText}</span>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={6} className="empty-row">
                  No service data matches these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        <span>Figures reflect the selected date range; click a service to filter</span>
        <span>Source: service usage telemetry</span>
      </div>
    </section>
  );
}
