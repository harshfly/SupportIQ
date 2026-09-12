import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import InboxSidebar, { INBOX_TICKETS } from './components/InboxSidebar';
import LoadingState from './components/LoadingState';
import ResultCard from './components/ResultCard';
import NewTicketModal from './components/NewTicketModal';
import AnalyticsDrawer from './components/AnalyticsDrawer';
import { analyzeTicket, checkHealth } from './api/client';
import {
  AlertCircle, Inbox, PanelLeftClose, PanelLeft,
  Mail, Clock, User, ArrowRight, Sparkles, CheckCircle2, ChevronLeft,
} from 'lucide-react';
import PriorityBadge from './components/PriorityBadge';

export default function App() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [backendHealth, setBackendHealth] = useState({ status: 'connecting', groq_configured: false });

  // Inbox state (dynamic array so new tickets can be added)
  const [inboxTickets, setInboxTickets] = useState(INBOX_TICKETS);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [analyzedIds, setAnalyzedIds] = useState(new Set());
  const [analyzedResults, setAnalyzedResults] = useState(new Map());

  // Modal & Drawer states
  const [isNewTicketOpen, setIsNewTicketOpen] = useState(false);
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);
  const [latencyHistory, setLatencyHistory] = useState([185, 210, 195]);

  // Default to Light Theme
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('supportiq_theme_v2');
      if (saved) return saved === 'dark';
      return false; // Default: Light theme
    }
    return false;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('supportiq_theme_v2', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => { checkHealth().then(setBackendHealth); }, []);

  // ── Analyze handler ──────────────────────────────────
  const runAnalysis = useCallback(async (ticket) => {
    // If already analyzed, just show cached result
    if (analyzedResults.has(ticket.id)) {
      setResult(analyzedResults.get(ticket.id));
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await analyzeTicket(ticket.body);
      setResult(data);
      if (data.latency_ms) {
        setLatencyHistory((prev) => [...prev.slice(-9), data.latency_ms]);
      }
      setAnalyzedIds((prev) => new Set(prev).add(ticket.id));
      setAnalyzedResults((prev) => new Map(prev).set(ticket.id, data));
    } catch (err) {
      setError(err.message || 'Analysis failed. Check backend connection.');
    } finally {
      setLoading(false);
    }
  }, [analyzedResults]);

  // ── Inbox ticket click ────────────────────────────────
  const handleInboxSelect = useCallback((ticket) => {
    setSelectedTicket(ticket);
    setError(null);
    runAnalysis(ticket);
  }, [runAnalysis]);

  // ── Custom ticket created ─────────────────────────────
  const handleSubmitCustomTicket = (newTicket) => {
    setInboxTickets((prev) => [newTicket, ...prev]);
    handleInboxSelect(newTicket);
  };

  const avgLatency = Math.round(
    latencyHistory.reduce((a, b) => a + b, 0) / (latencyHistory.length || 1)
  );

  // ── Re-analyze ────────────────────────────────────────
  const handleReAnalyze = () => {
    if (!selectedTicket) return;
    // Clear cache for this ticket
    setAnalyzedResults((prev) => {
      const next = new Map(prev);
      next.delete(selectedTicket.id);
      return next;
    });
    runAnalysis(selectedTicket);
  };

  const PRIORITY_DOT = {
    Urgent: '#ff3b30',
    High: '#ff9500',
    Medium: '#ffcc00',
    Low: '#30d158',
  };

  return (
    <div
      className="h-screen flex flex-col font-sans transition-colors duration-300 overflow-hidden"
      style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
    >
      {/* Ambient mesh */}
      <div className="ambient-mesh" />

      <Navbar
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        onOpenAnalytics={() => setIsAnalyticsOpen(true)}
      />

      {/* ══════ App Shell: Responsive Master-Detail Layout ══════════════ */}
      <div className="flex-1 relative z-10 flex overflow-hidden">

        {/* ── Sidebar: On mobile visible when no ticket is selected; on desktop always side-by-side ── */}
        <aside
          className={`
            ${selectedTicket ? 'hidden md:flex' : 'flex'}
            w-full md:w-[320px] lg:w-[340px] flex-shrink-0 flex-col overflow-hidden transition-all duration-300
          `}
          style={{
            borderRight: '1px solid var(--border-secondary)',
          }}
        >
          <InboxSidebar
            tickets={inboxTickets}
            selectedId={selectedTicket?.id || null}
            analyzedIds={analyzedIds}
            onSelectTicket={handleInboxSelect}
            loading={loading}
            onOpenNewTicket={() => setIsNewTicketOpen(true)}
          />
        </aside>

        {/* ── Detail Panel: On mobile visible when ticket is selected; on desktop always side-by-side ── */}
        <main
          className={`
            ${selectedTicket ? 'flex' : 'hidden md:flex'}
            flex-1 flex-col overflow-y-auto min-w-0
          `}
        >
          {/* ── No Ticket Selected: Empty State (Desktop only) ──────────── */}
          {!selectedTicket && (
            <div className="h-full flex items-center justify-center p-8">
              <div className="text-center max-w-[380px] anim-fade-in" style={{ animationFillMode: 'forwards' }}>
                <div
                  className="w-16 h-16 rounded-[18px] mx-auto mb-5 flex items-center justify-center"
                  style={{
                    background: 'linear-gradient(135deg, var(--accent), #5e5ce6)',
                    boxShadow: '0 8px 24px rgba(0, 113, 227, 0.20)',
                  }}
                >
                  <Inbox className="w-8 h-8 text-white" />
                </div>

                <h2
                  className="text-[22px] font-bold tracking-[-0.03em] mb-2"
                  style={{ color: 'var(--text-primary)' }}
                >
                  Select a ticket
                </h2>
                <p
                  className="text-[14px] leading-[1.6] mb-6"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Choose a customer ticket from the inbox to instantly classify its priority, detect sentiment, and generate a response draft.
                </p>

                {/* Quick stats */}
                <div
                  className="inline-flex items-center gap-4 px-4 py-2.5 rounded-[12px]"
                  style={{
                    background: 'var(--surface-secondary)',
                    border: '1px solid var(--border-primary)',
                  }}
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-medium" style={{ color: 'var(--text-tertiary)' }}>
                    <Mail className="w-3 h-3" style={{ color: 'var(--accent)' }} />
                    {inboxTickets.length} tickets
                  </div>
                  <div style={{ width: 1, height: 14, background: 'var(--border-primary)' }} />
                  <div className="flex items-center gap-1.5 text-[11px] font-medium" style={{ color: 'var(--text-tertiary)' }}>
                    <CheckCircle2 className="w-3 h-3" style={{ color: 'var(--low)' }} />
                    {analyzedIds.size} triaged
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── Ticket Selected: Detail View ─────────────── */}
          {selectedTicket && (
            <div className="h-full flex flex-col min-w-0">

              {/* ── Ticket Header Bar ─────────────────────── */}
              <div
                className="flex-shrink-0 px-4 sm:px-8 py-3.5 sm:py-4 flex items-center justify-between gap-2.5 sm:gap-4"
                style={{
                  background: 'var(--surface-secondary)',
                  borderBottom: '1px solid var(--border-secondary)',
                }}
              >
                <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1">
                  {/* Mobile Back Button */}
                  <button
                    type="button"
                    onClick={() => setSelectedTicket(null)}
                    className="md:hidden flex items-center gap-1 text-[12px] font-semibold px-2.5 py-1.5 rounded-lg flex-shrink-0 transition-all active:scale-95"
                    style={{
                      color: 'var(--accent)',
                      background: 'var(--accent-ultra-light)',
                      border: '1px solid var(--border-secondary)',
                    }}
                    aria-label="Back to Inbox"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Inbox</span>
                  </button>

                  {/* Avatar */}
                  <div
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-[12px] sm:text-[13px] font-bold text-white flex-shrink-0"
                    style={{ background: selectedTicket.avatarColor }}
                  >
                    {selectedTicket.initials}
                  </div>

                  {/* Sender + Subject */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span
                        className="text-[13px] sm:text-[14px] font-semibold tracking-[-0.01em] truncate"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {selectedTicket.sender}
                      </span>
                      <span className="text-[10px] sm:text-[11px] font-medium flex-shrink-0" style={{ color: 'var(--text-quaternary)' }}>
                        {selectedTicket.time}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="w-[6px] h-[6px] rounded-full flex-shrink-0"
                        style={{ background: PRIORITY_DOT[selectedTicket.priority] }}
                      />
                      <span
                        className="text-[11px] sm:text-[12px] truncate"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {selectedTicket.subject}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Status Priority Badge */}
                {analyzedIds.has(selectedTicket.id) && !loading && (
                  <div className="flex-shrink-0">
                    <PriorityBadge priority={result?.priority || 'Low'} size="sm" />
                  </div>
                )}
              </div>

              {/* ── Scrollable Content ─────────────────────── */}
              <div className="flex-1 overflow-y-auto overscroll-contain">
                <div className="max-w-[680px] mx-auto px-4 sm:px-8 py-5 sm:py-8">

                  {/* ── Original Ticket Body ──────────────── */}
                  <div
                    className="rounded-[16px] p-5 mb-6 anim-fade-in"
                    style={{
                      animationFillMode: 'forwards',
                      background: 'var(--surface-secondary)',
                      border: '1px solid var(--border-primary)',
                      boxShadow: 'var(--shadow-xs)',
                    }}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <Mail className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                      <span
                        className="text-[11px] font-semibold uppercase tracking-[0.06em]"
                        style={{ color: 'var(--text-tertiary)' }}
                      >
                        Original Message
                      </span>
                    </div>
                    <p
                      className="text-[14px] leading-[1.7]"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {selectedTicket.body}
                    </p>
                  </div>

                  {/* ── Loading ────────────────────────────── */}
                  {loading && <LoadingState />}

                  {/* ── Error ──────────────────────────────── */}
                  {error && (
                    <div
                      className="rounded-[16px] flex items-start gap-3 p-4 mb-6 anim-fade-in"
                      style={{
                        animationFillMode: 'forwards',
                        border: '1px solid rgba(255, 59, 48, 0.20)',
                        background: 'var(--urgent-bg)',
                      }}
                    >
                      <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: 'var(--urgent)' }} />
                      <div>
                        <p className="text-[13px] font-semibold mb-0.5" style={{ color: 'var(--urgent)' }}>
                          Analysis Failed
                        </p>
                        <p className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                          {error}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* ── AI Analysis Result ────────────────── */}
                  {result && !loading && (
                    <div>
                      {/* Section Divider */}
                      <div className="flex items-center gap-3 mb-5">
                        <div
                          className="flex items-center gap-2 px-3 py-[5px] rounded-full"
                          style={{
                            background: 'var(--accent-ultra-light)',
                            border: '1px solid var(--border-secondary)',
                          }}
                        >
                          <Sparkles className="w-3 h-3" style={{ color: 'var(--accent)' }} />
                          <span
                            className="text-[11px] font-semibold"
                            style={{ color: 'var(--accent)' }}
                          >
                            AI Triage Result
                          </span>
                        </div>
                        <div className="flex-1 h-px" style={{ background: 'var(--border-primary)' }} />
                      </div>

                      <ResultCard result={result} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ── Modals & Drawers ───────────────────────────── */}
      <NewTicketModal
        isOpen={isNewTicketOpen}
        onClose={() => setIsNewTicketOpen(false)}
        onSubmitTicket={handleSubmitCustomTicket}
      />

      <AnalyticsDrawer
        isOpen={isAnalyticsOpen}
        onClose={() => setIsAnalyticsOpen(false)}
        tickets={inboxTickets}
        analyzedIds={analyzedIds}
        analyzedResults={analyzedResults}
        avgLatencyMs={avgLatency}
      />
    </div>
  );
}
