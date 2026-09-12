import React, { useEffect, useRef } from 'react';
import { ArrowRight, RotateCcw, Sparkles } from 'lucide-react';

export default function TicketForm({ ticketText, setTicketText, onSubmit, loading }) {
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.max(140, textareaRef.current.scrollHeight)}px`;
    }
  }, [ticketText]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!ticketText.trim() || loading) return;
    onSubmit(ticketText.trim());
  };

  const handleKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleClear = () => {
    setTicketText('');
    textareaRef.current?.focus();
  };

  const charCount = ticketText.length;
  const canSubmit = ticketText.trim().length >= 5 && !loading;

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-card mb-8 opacity-0 anim-fade-in-up delay-300 overflow-hidden"
      style={{ animationFillMode: 'forwards' }}
    >
      {/* Top accent line */}
      <div
        className="h-[2px] w-full"
        style={{
          background: 'linear-gradient(90deg, transparent 0%, var(--accent) 50%, transparent 100%)',
          opacity: 0.4,
        }}
      />

      <div className="p-5 sm:p-7">
        {/* Label Row */}
        <div className="flex items-center justify-between mb-4">
          <label
            htmlFor="ticket-input"
            className="text-[11px] font-semibold uppercase tracking-[0.08em] flex items-center gap-2"
            style={{ color: 'var(--text-tertiary)' }}
          >
            <span
              className="w-5 h-5 rounded-md flex items-center justify-center"
              style={{ background: 'var(--accent-ultra-light)' }}
            >
              <Sparkles className="w-3 h-3" style={{ color: 'var(--accent)' }} />
            </span>
            Customer Ticket Input
          </label>
          {ticketText && !loading && (
            <button
              type="button"
              onClick={handleClear}
              className="flex items-center gap-1 text-[11px] font-medium transition-colors duration-200"
              style={{ color: 'var(--text-quaternary)' }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-quaternary)'}
            >
              <RotateCcw className="w-3 h-3" />
              Clear
            </button>
          )}
        </div>

        {/* Textarea */}
        <div className="relative">
          <textarea
            id="ticket-input"
            ref={textareaRef}
            rows={5}
            value={ticketText}
            onChange={(e) => setTicketText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Paste a customer inquiry, bug report, billing complaint, or security concern..."
            disabled={loading}
            className="w-full resize-none outline-none font-sans transition-all duration-300"
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-primary)',
              borderRadius: 'var(--radius-md)',
              padding: '16px 18px',
              fontSize: '14px',
              lineHeight: '1.7',
              color: 'var(--text-primary)',
              minHeight: '140px',
            }}
            onFocus={(e) => {
              e.target.style.borderColor = 'var(--border-focus)';
              e.target.style.boxShadow = 'var(--shadow-glow)';
              e.target.style.background = 'var(--surface-elevated)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'var(--border-primary)';
              e.target.style.boxShadow = 'none';
              e.target.style.background = 'var(--bg-secondary)';
            }}
          />
        </div>

        {/* Bottom Bar */}
        <div
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mt-4 pt-4"
          style={{ borderTop: '1px solid var(--border-secondary)' }}
        >
          <div
            className="flex items-center gap-2.5 text-[11px] font-medium"
            style={{ color: 'var(--text-quaternary)' }}
          >
            <span>{charCount} chars</span>
            <span style={{ opacity: 0.3 }}>·</span>
            <span className="hidden sm:inline-flex items-center gap-1">
              <kbd
                className="px-1.5 py-0.5 rounded text-[10px] font-mono"
                style={{
                  background: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-primary)',
                  color: 'var(--text-tertiary)',
                }}
              >
                ⌘↵
              </kbd>
              <span>to analyze</span>
            </span>
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className="btn-primary w-full sm:w-auto"
          >
            {loading ? (
              <>
                <div
                  className="w-4 h-4 rounded-full animate-spin"
                  style={{ border: '2px solid rgba(255,255,255,0.25)', borderTopColor: '#fff' }}
                />
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Analyze Ticket</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
