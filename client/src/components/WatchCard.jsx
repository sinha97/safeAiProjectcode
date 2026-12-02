import React from 'react';
import { formatPercent } from '../utils/formatters.js';

export default function WatchCard({ watch, activeService, onFocusService }) {
  const isFocused = Boolean(watch && activeService === watch.service);

  return (
    <article className="panel watch-panel">
      <div className="panel-head">
        <div>
          <p className="eyebrow">WORTH A LOOK</p>
          <h2>Automatic watch</h2>
        </div>
        <span className="spark-icon" aria-hidden="true">⌁</span>
      </div>

      {watch ? (
        <div className="watch-content">
          <div className="watch-icon" aria-hidden="true">↗</div>
          <div className="watch-body">
            <div className="watch-title">{watch.service} error rate is rising</div>
            <p className="watch-copy">
              Up <b>{(watch.errorRateChange * 100).toFixed(2)} percentage points</b> in the second half of this range. Current rate: <b>{formatPercent(watch.errorRate)}</b>.
            </p>
            {onFocusService && (
              <button
                type="button"
                className="watch-action"
                onClick={() => onFocusService(isFocused ? 'all' : watch.service)}
              >
                {isFocused ? 'Show all services' : `Filter to ${watch.service}`}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="watch-content">
          <p className="watch-empty">
            No service error rate rose by 0.10 percentage points or more between the first and second halves of this range.
          </p>
        </div>
      )}

      <div className="watch-foot">
        <span className="status-dot amber" aria-hidden="true" />
        <span>Compared with the first half of the selected period</span>
      </div>
    </article>
  );
}
