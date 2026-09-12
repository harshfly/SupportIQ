import React from 'react';
import { CreditCard, ShieldAlert, User, Sparkles } from 'lucide-react';
import { SAMPLE_TICKETS } from '../data/sampleTickets';

const ICONS = {
  CreditCard,
  ShieldAlert,
  User,
};

const PRIORITY_COLORS = {
  Urgent: {
    bg: 'var(--urgent-bg)',
    text: 'var(--urgent)',
    border: 'rgba(255, 59, 48, 0.15)',
    iconBg: 'rgba(255, 59, 48, 0.10)',
  },
  High: {
    bg: 'var(--high-bg)',
    text: 'var(--high)',
    border: 'rgba(255, 149, 0, 0.15)',
    iconBg: 'rgba(255, 149, 0, 0.10)',
  },
  Low: {
    bg: 'var(--low-bg)',
    text: 'var(--low)',
    border: 'rgba(48, 209, 88, 0.15)',
    iconBg: 'rgba(48, 209, 88, 0.10)',
  },
};

export default function SamplePresets({ onSelectPreset, selectedText, disabled }) {
  return (
    <div className="w-full mb-8 opacity-0 anim-fade-in-up delay-200" style={{ animationFillMode: 'forwards' }}>
      <div className="flex items-center justify-between mb-3 px-0.5">
        <div className="flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
          <span
            className="text-[11px] font-semibold uppercase tracking-[0.08em]"
            style={{ color: 'var(--text-tertiary)' }}
          >
            Quick Scenarios
          </span>
        </div>
        <span className="text-[11px]" style={{ color: 'var(--text-quaternary)' }}>
          Click to auto-triage
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {SAMPLE_TICKETS.slice(0, 3).map((item, idx) => {
          const IconComp = ICONS[item.icon] || Sparkles;
          const isSelected = selectedText === item.text;
          const colors = PRIORITY_COLORS[item.priority] || PRIORITY_COLORS.Low;

          return (
            <button
              key={item.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectPreset(item.text)}
              className="group text-left relative overflow-hidden transition-all duration-300 rounded-[16px]"
              style={{
                padding: '16px',
                background: isSelected ? 'var(--accent-ultra-light)' : 'var(--surface-secondary)',
                border: isSelected
                  ? '1.5px solid var(--border-focus)'
                  : '1px solid var(--border-primary)',
                boxShadow: isSelected ? 'var(--shadow-glow)' : 'var(--shadow-xs)',
                opacity: disabled ? 0.5 : 1,
                cursor: disabled ? 'not-allowed' : 'pointer',
                animationDelay: `${200 + idx * 80}ms`,
              }}
              onMouseEnter={(e) => {
                if (!disabled && !isSelected) {
                  e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                  e.currentTarget.style.borderColor = 'var(--border-focus)';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }
              }}
              onMouseLeave={(e) => {
                if (!disabled && !isSelected) {
                  e.currentTarget.style.boxShadow = 'var(--shadow-xs)';
                  e.currentTarget.style.borderColor = 'var(--border-primary)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }
              }}
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-9 h-9 rounded-[10px] flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-105"
                  style={{
                    background: colors.iconBg,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <IconComp className="w-4 h-4" style={{ color: colors.text }} strokeWidth={2} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h4
                      className="text-[13px] font-semibold tracking-[-0.01em] truncate"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {item.title}
                    </h4>
                    <span
                      className="text-[10px] font-semibold px-2 py-[2px] rounded-full flex-shrink-0"
                      style={{
                        background: colors.bg,
                        color: colors.text,
                        border: `1px solid ${colors.border}`,
                      }}
                    >
                      {item.priority}
                    </span>
                  </div>
                  <p
                    className="text-[11px] leading-[1.5] truncate"
                    style={{ color: 'var(--text-tertiary)' }}
                  >
                    {item.text}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
