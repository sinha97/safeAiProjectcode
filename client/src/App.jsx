import React, { useMemo, useState } from 'react';
import DailyErrorChart from './components/DailyErrorChart.jsx';
import FilterBar from './components/FilterBar.jsx';
import KpiStrip from './components/KpiStrip.jsx';
import ServiceTable from './components/ServiceTable.jsx';
import TopBar from './components/TopBar.jsx';
import WatchCard from './components/WatchCard.jsx';
import { BRIEFING_DATE, DEFAULT_FILTERS } from './constants/dashboard.js';
import { useUsageData } from './hooks/useUsageData.js';
import { formatLongDate, formatRangeLabel } from './utils/formatters.js';

export default function App() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const { data, error, loading } = useUsageData(filters);

  const uniqueDays = useMemo(() => {
    const dates = data?.rows.map((row) => row.date) || [];
    return new Set(dates).size;
  }, [data]);

  const rangeLabel = formatRangeLabel(filters.from, filters.to);
  const briefingLabel = formatLongDate(BRIEFING_DATE).toUpperCase();

  function handleFilterChange(field, value) {
    setFilters((prev) => ({ ...prev, [field]: value }));
  }

  function handleSelectService(serviceName) {
    setFilters((prev) => ({ ...prev, service: serviceName }));
  }

  function handleResetFilters() {
    setFilters(DEFAULT_FILTERS);
  }

  return (
    <div className="shell">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <TopBar rangeLabel={rangeLabel} />

      <main id="main-content" tabIndex={-1}>
        <section className="intro">
          <div>
            <p className="eyebrow">
              {briefingLabel} <span className="eyebrow-dot" aria-hidden="true">·</span> DAILY BRIEFING
            </p>
            <h1>Good morning.</h1>
            <p className="intro-copy">A clear read on service health, usage, and spend.</p>
          </div>

          <FilterBar
            filters={filters}
            services={data?.services || []}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
          />
        </section>

        {error && (
          <div className="notice error-notice" role="alert">
            {error}
          </div>
        )}

        <KpiStrip data={data} uniqueDays={uniqueDays} />

        <section className="insight-row" aria-label="Health trend and watch">
          <DailyErrorChart rows={data?.rows || []} />
          <WatchCard
            watch={data?.summary.watch}
            activeService={filters.service}
            onFocusService={handleSelectService}
          />
        </section>

        <div className={loading ? 'loading-state is-loading' : 'loading-state'}>
          {loading ? 'Updating view…' : ''}
        </div>

        <ServiceTable
          services={data?.summary.services || []}
          rows={data?.rows || []}
          activeService={filters.service}
          onSelectService={handleSelectService}
        />
      </main>

      <footer className="page-footer">
        <span>
          <b className="footer-logo" aria-hidden="true">S</b>
          SERVICE PULSE
        </span>
        <span>Built for the first ten minutes of your day.</span>
        <span>
          DATA WINDOW <b>{uniqueDays} DAYS</b>
        </span>
      </footer>
    </div>
  );
}
