import React from 'react';

export default function TopBar({ rangeLabel }) {
  return (
    <header className="topbar">
      <a className="brand" href="/" aria-label="Service Pulse home">
        <span className="brand-mark" aria-hidden="true">S</span>
        <span>
          service<span className="brand-light">pulse</span>
        </span>
      </a>
      <div className="top-meta">
        <span className="live-dot" aria-hidden="true" />
        <span>USAGE OVERVIEW</span>
        <span className="divider" aria-hidden="true">/</span>
        <span>{rangeLabel}</span>
      </div>
      <div className="updated">
        <span className="avatar" aria-hidden="true">OP</span>
        <span>Operations</span>
      </div>
    </header>
  );
}
