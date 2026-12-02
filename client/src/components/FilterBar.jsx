import React, { useId } from 'react';
import { DEFAULT_FILTERS } from '../constants/dashboard.js';

export default function FilterBar({ filters, services, onChange, onReset }) {
  const baseId = useId();
  const serviceId = `${baseId}-service`;
  const fromId = `${baseId}-from`;
  const toId = `${baseId}-to`;
  const searchId = `${baseId}-search`;

  const isFiltered =
    filters.service !== DEFAULT_FILTERS.service ||
    filters.from !== DEFAULT_FILTERS.from ||
    filters.to !== DEFAULT_FILTERS.to ||
    filters.search.trim() !== DEFAULT_FILTERS.search;

  return (
    <search aria-label="Filter service usage">
      <form className="filters" onSubmit={(event) => event.preventDefault()}>
        <div className="filter service-filter">
          <label htmlFor={serviceId}>Service</label>
          <select
            id={serviceId}
            name="service"
            value={filters.service}
            onChange={(event) => onChange('service', event.target.value)}
          >
            <option value="all">All services</option>
            {services.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter date-filter">
          <label htmlFor={fromId}>From</label>
          <input
            id={fromId}
            name="from"
            type="date"
            value={filters.from}
            onChange={(event) => onChange('from', event.target.value)}
          />
        </div>

        <div className="filter date-filter">
          <label htmlFor={toId}>To</label>
          <input
            id={toId}
            name="to"
            type="date"
            value={filters.to}
            onChange={(event) => onChange('to', event.target.value)}
          />
        </div>

        <div className="search-field">
          <label htmlFor={searchId} className="visually-hidden">
            Search service or region
          </label>
          <span className="search-icon" aria-hidden="true">⌕</span>
          <input
            id={searchId}
            name="q"
            type="search"
            placeholder="Search service or region"
            value={filters.search}
            onChange={(event) => onChange('search', event.target.value)}
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
          />
        </div>

        {isFiltered && (
          <button type="button" className="reset-button" onClick={onReset}>
            Reset
          </button>
        )}
      </form>
    </search>
  );
}
