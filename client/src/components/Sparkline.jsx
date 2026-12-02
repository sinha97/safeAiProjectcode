import React from 'react';

export default function Sparkline({ values }) {
  if (!values.length) return null;

  const low = Math.min(...values);
  const high = Math.max(...values);
  const spread = high - low || 1;
  const points = values
    .map((value, index) => {
      const x = values.length === 1 ? 25 : (index * 50) / (values.length - 1);
      const y = 15 - ((value - low) / spread) * 12;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg viewBox="0 0 50 18" aria-hidden="true">
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
