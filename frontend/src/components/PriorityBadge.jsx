import React from 'react';

const STYLES = {
  Urgent: {
    bg: 'var(--urgent-bg)',
    color: 'var(--urgent)',
    border: 'rgba(255, 59, 48, 0.18)',
    dot: '#ff3b30',
    pulse: true,
  },
  High: {
    bg: 'var(--high-bg)',
    color: 'var(--high)',
    border: 'rgba(255, 149, 0, 0.18)',
    dot: '#ff9500',
    pulse: false,
  },
  Medium: {
    bg: 'var(--medium-bg)',
    color: 'var(--medium)',
    border: 'rgba(255, 204, 0, 0.18)',
    dot: '#ffcc00',
    pulse: false,
  },
  Low: {
    bg: 'var(--low-bg)',
    color: 'var(--low)',
    border: 'rgba(48, 209, 88, 0.18)',
    dot: '#30d158',
    pulse: false,
  },
};

export default function PriorityBadge({ priority = 'Low', size = 'md' }) {
  const s = STYLES[priority] || STYLES.Low;

  const sizeMap = {
    sm: { fontSize: '10px', px: '8px', py: '3px', dotSize: 5, gap: '5px' },
    md: { fontSize: '11px', px: '10px', py: '4px', dotSize: 6, gap: '6px' },
    lg: { fontSize: '12px', px: '12px', py: '5px', dotSize: 7, gap: '7px' },
  };
  const sz = sizeMap[size] || sizeMap.md;

  return (
    <span
      className="inline-flex items-center font-semibold"
      style={{
        background: s.bg,
        color: s.color,
        border: `1px solid ${s.border}`,
        borderRadius: 'var(--radius-full)',
        padding: `${sz.py} ${sz.px}`,
        fontSize: sz.fontSize,
        gap: sz.gap,
        letterSpacing: '-0.01em',
        lineHeight: 1,
      }}
    >
      <span className="relative inline-flex" style={{ width: sz.dotSize, height: sz.dotSize }}>
        {s.pulse && (
          <span
            className="absolute inset-0 rounded-full animate-ping"
            style={{ backgroundColor: s.dot, opacity: 0.5 }}
          />
        )}
        <span
          className="relative rounded-full"
          style={{ width: sz.dotSize, height: sz.dotSize, backgroundColor: s.dot }}
        />
      </span>
      <span>{priority}</span>
    </span>
  );
}
