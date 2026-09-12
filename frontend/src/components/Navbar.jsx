import React from 'react';
import { Sparkles, Moon, Sun, Zap, Activity, BarChart3 } from 'lucide-react';

export default function Navbar({ darkMode, setDarkMode, onOpenAnalytics }) {

  return (
    <header
      className="sticky top-0 z-50 w-full"
      style={{
        background: darkMode
          ? 'rgba(10, 10, 14, 0.55)'
          : 'rgba(255, 255, 255, 0.45)',
        backdropFilter: 'blur(60px) saturate(200%)',
        WebkitBackdropFilter: 'blur(60px) saturate(200%)',
        borderBottom: `0.5px solid ${darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)'}`,
        boxShadow: darkMode
          ? '0 1px 0 rgba(255,255,255,0.03), 0 4px 24px rgba(0,0,0,0.25)'
          : '0 1px 0 rgba(255,255,255,0.6), 0 4px 24px rgba(0,0,0,0.04)',
      }}
    >
      {/* Subtle top-edge highlight for depth */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{
          background: darkMode
            ? 'linear-gradient(90deg, transparent 10%, rgba(255,255,255,0.06) 50%, transparent 90%)'
            : 'linear-gradient(90deg, transparent 10%, rgba(255,255,255,0.8) 50%, transparent 90%)',
        }}
      />

      <div className="w-full px-5 sm:px-6 h-[52px] flex items-center justify-between relative">

        {/* ── Left: Logo ─────────────────────────────── */}
        <div className="flex items-center gap-2.5">
          {/* 3D Chat Bot Icon mark */}
          <div className="relative flex items-center justify-center">
            <img
              src="/assets/logo-icon.png"
              alt="SupportIQ"
              className="w-[32px] h-[32px] object-contain relative z-10 transition-transform duration-300 hover:scale-105 select-none drop-shadow-sm"
            />
            {/* Ambient glow behind icon */}
            <div
              className="absolute -inset-1 rounded-full -z-0"
              style={{
                background: 'radial-gradient(circle, rgba(0,113,227,0.45) 0%, transparent 70%)',
                opacity: darkMode ? 0.4 : 0.2,
                filter: 'blur(6px)',
              }}
            />
          </div>

          {/* Wordmark logo image */}
          <div className="flex items-center gap-2">
            <img
              src={darkMode ? '/assets/supportiq-logo-dark.png' : '/assets/supportiq-logo-light.png'}
              alt="SupportIQ"
              className="h-[21px] w-auto object-contain select-none transition-opacity duration-200"
            />
            <span
              className="hidden sm:inline-flex items-center gap-1 text-[10px] font-semibold tracking-[0.04em] uppercase px-1.5 py-[2px] rounded-[5px]"
              style={{
                color: 'var(--accent)',
                background: 'var(--accent-ultra-light)',
                border: `1px solid ${darkMode ? 'rgba(0,113,227,0.15)' : 'rgba(0,113,227,0.10)'}`,
              }}
            >
              AI Triage
            </span>
          </div>
        </div>

        {/* ── Right: Controls ────────────────────────── */}
        <div className="flex items-center gap-2">

          {/* Analytics Button */}
          <button
            type="button"
            onClick={onOpenAnalytics}
            aria-label="View Triage Analytics"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 h-8 sm:h-9 rounded-[10px] text-[11px] sm:text-[12px] font-semibold transition-all duration-200 active:scale-95 hover:opacity-90"
            style={{
              background: darkMode ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.04)',
              border: `1px solid ${darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'}`,
              color: 'var(--text-secondary)',
            }}
            title="Open Triage Analytics & ROI"
          >
            <BarChart3 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--accent)]" />
            <span className="hidden xs:inline">Analytics</span>
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle Theme"
            className="group relative w-8 h-8 sm:w-9 sm:h-9 rounded-[10px] flex items-center justify-center transition-all duration-250"
            style={{
              background: darkMode
                ? 'rgba(255, 255, 255, 0.05)'
                : 'rgba(0, 0, 0, 0.03)',
              border: `1px solid ${darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}`,
              boxShadow: darkMode
                ? 'inset 0 1px 1px rgba(255,255,255,0.03)'
                : 'inset 0 1px 1px rgba(255,255,255,0.5), 0 1px 2px rgba(0,0,0,0.03)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = darkMode
                ? 'rgba(255, 255, 255, 0.10)'
                : 'rgba(0, 0, 0, 0.06)';
              e.currentTarget.style.borderColor = darkMode
                ? 'rgba(255,255,255,0.12)'
                : 'rgba(0,0,0,0.08)';
              e.currentTarget.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = darkMode
                ? 'rgba(255, 255, 255, 0.05)'
                : 'rgba(0, 0, 0, 0.03)';
              e.currentTarget.style.borderColor = darkMode
                ? 'rgba(255,255,255,0.06)'
                : 'rgba(0,0,0,0.04)';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            {darkMode ? (
              <Sun className="w-[15px] h-[15px] transition-transform duration-300 group-hover:rotate-45" style={{ color: '#ffcc00' }} />
            ) : (
              <Moon className="w-[15px] h-[15px] transition-transform duration-300 group-hover:-rotate-12" style={{ color: 'var(--text-secondary)' }} />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
