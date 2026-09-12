import React from 'react';
import {
  X, BarChart3, Clock, Zap, ShieldCheck, Database,
  TrendingUp, CheckCircle2, AlertTriangle, Layers,
} from 'lucide-react';

export default function AnalyticsDrawer({
  isOpen,
  onClose,
  tickets = [],
  analyzedIds = new Set(),
  analyzedResults = new Map(),
  avgLatencyMs = 210,
}) {
  if (!isOpen) return null;

  const totalTickets = tickets.length;
  const triagedCount = analyzedIds.size;
  const pendingCount = Math.max(0, totalTickets - triagedCount);

  // Calculate estimated time saved: ~3.5 minutes per ticket triaged
  const timeSavedMinutes = (triagedCount * 3.5).toFixed(1);

  // Priority count aggregation from analyzed results or tickets
  const priorityCounts = { Urgent: 0, High: 0, Medium: 0, Low: 0 };
  let cacheHits = 0;
  let groqCount = 0;
  let geminiCount = 0;
  let fallbackCount = 0;

  analyzedResults.forEach((res) => {
    const prio = res.priority || 'Low';
    if (priorityCounts[prio] !== undefined) priorityCounts[prio]++;
    if (res.cached) cacheHits++;
    if (res.source === 'groq') groqCount++;
    else if (res.source === 'gemini') geminiCount++;
    else if (res.source === 'fallback') fallbackCount++;
  });

  return (
    <div className="fixed inset-0 z-50 flex justify-end overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div
        className="relative w-full max-w-md h-full glass-card p-6 sm:p-7 overflow-y-auto z-10 shadow-2xl anim-slide-left flex flex-col border-l border-[var(--border-secondary)]"
        style={{
          background: 'var(--surface-elevated)',
          color: 'var(--text-primary)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-[var(--border-secondary)]">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, var(--accent), #5e5ce6)',
                boxShadow: '0 2px 10px rgba(0,113,227,0.25)',
              }}
            >
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-[16px] font-bold tracking-tight">Triage Analytics & ROI</h3>
              <p className="text-[11px] text-[var(--text-tertiary)]">Live operations telemetry and time savings</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Top ROI KPI Cards */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div
            className="p-4 rounded-2xl border border-[var(--border-secondary)]"
            style={{ background: 'var(--surface-secondary)' }}
          >
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--low)] mb-1">
              <Clock className="w-3.5 h-3.5" />
              <span>Time Saved</span>
            </div>
            <div className="text-[24px] font-bold tracking-tight text-[var(--text-primary)]">
              ~{timeSavedMinutes} <span className="text-[13px] font-medium text-[var(--text-tertiary)]">mins</span>
            </div>
            <p className="text-[10px] text-[var(--text-quaternary)] mt-0.5">
              Based on 3.5 min/ticket manual baseline
            </p>
          </div>

          <div
            className="p-4 rounded-2xl border border-[var(--border-secondary)]"
            style={{ background: 'var(--surface-secondary)' }}
          >
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--accent)] mb-1">
              <Zap className="w-3.5 h-3.5" />
              <span>Avg Latency</span>
            </div>
            <div className="text-[24px] font-bold tracking-tight text-[var(--text-primary)]">
              {avgLatencyMs} <span className="text-[13px] font-medium text-[var(--text-tertiary)]">ms</span>
            </div>
            <p className="text-[10px] text-[var(--text-quaternary)] mt-0.5">
              Groq LPU hardware acceleration
            </p>
          </div>
        </div>

        {/* Priority Breakdown */}
        <div className="mb-6 p-4 rounded-2xl border border-[var(--border-secondary)] bg-[var(--surface-secondary)]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[12px] font-bold text-[var(--text-primary)]">Priority Distribution</span>
            <span className="text-[11px] text-[var(--text-quaternary)]">{triagedCount} Analyzed</span>
          </div>

          <div className="space-y-2.5">
            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="flex items-center gap-1.5 font-medium text-[var(--urgent)]">
                  <span className="w-2 h-2 rounded-full bg-[var(--urgent)]" /> Urgent
                </span>
                <span className="font-semibold">{priorityCounts.Urgent}</span>
              </div>
              <div className="h-1.5 w-full bg-[var(--border-primary)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--urgent)] rounded-full transition-all duration-500"
                  style={{ width: `${triagedCount ? (priorityCounts.Urgent / triagedCount) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="flex items-center gap-1.5 font-medium text-[var(--high)]">
                  <span className="w-2 h-2 rounded-full bg-[var(--high)]" /> High
                </span>
                <span className="font-semibold">{priorityCounts.High}</span>
              </div>
              <div className="h-1.5 w-full bg-[var(--border-primary)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--high)] rounded-full transition-all duration-500"
                  style={{ width: `${triagedCount ? (priorityCounts.High / triagedCount) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="flex items-center gap-1.5 font-medium text-[var(--medium)]">
                  <span className="w-2 h-2 rounded-full bg-[var(--medium)]" /> Medium
                </span>
                <span className="font-semibold">{priorityCounts.Medium}</span>
              </div>
              <div className="h-1.5 w-full bg-[var(--border-primary)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--medium)] rounded-full transition-all duration-500"
                  style={{ width: `${triagedCount ? (priorityCounts.Medium / triagedCount) * 100 : 0}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="flex items-center gap-1.5 font-medium text-[var(--low)]">
                  <span className="w-2 h-2 rounded-full bg-[var(--low)]" /> Low
                </span>
                <span className="font-semibold">{priorityCounts.Low}</span>
              </div>
              <div className="h-1.5 w-full bg-[var(--border-primary)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--low)] rounded-full transition-all duration-500"
                  style={{ width: `${triagedCount ? (priorityCounts.Low / triagedCount) * 100 : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* AI Cascade Architecture Status */}
        <div className="mb-6 p-4 rounded-2xl border border-[var(--border-secondary)] bg-[var(--surface-secondary)]">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="w-4 h-4 text-[var(--accent)]" />
            <span className="text-[12px] font-bold text-[var(--text-primary)]">Multi-Provider Cascade Health</span>
          </div>

          <div className="space-y-2 text-[11px]">
            <div className="flex items-center justify-between p-2 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-secondary)]">
              <span className="font-medium">Provider 1: Groq (Qwen 3.8)</span>
              <span className="text-[var(--low)] font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--low)] animate-pulse" /> Active ({groqCount})
              </span>
            </div>

            <div className="flex items-center justify-between p-2 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-secondary)]">
              <span className="font-medium">Provider 2: Gemini 2.5 Flash</span>
              <span className="text-[var(--accent)] font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" /> Standby ({geminiCount})
              </span>
            </div>

            <div className="flex items-center justify-between p-2 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-secondary)]">
              <span className="font-medium">Provider 3: Local Heuristic</span>
              <span className="text-[var(--text-tertiary)] font-semibold">Ready ({fallbackCount})</span>
            </div>
          </div>
        </div>

        {/* In-Memory Cache Efficiency */}
        <div className="mt-auto p-4 rounded-2xl border border-[var(--border-secondary)] bg-[var(--accent-ultra-light)]">
          <div className="flex items-center gap-2 mb-1 text-[var(--accent)] font-semibold text-[12px]">
            <Database className="w-4 h-4" />
            <span>Cache Efficiency</span>
          </div>
          <p className="text-[11px] text-[var(--text-secondary)]">
            {cacheHits} ticket triage results served instantly from local in-memory cache without burning API quotas.
          </p>
        </div>
      </div>
    </div>
  );
}
