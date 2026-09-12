import React, { useState, useEffect } from 'react';
import {
  Check, Copy, Send, Clock, Lightbulb, Tag,
  MessageSquareText, Bot, Layers, Smile, ChevronRight,
  AlertTriangle, Wand2, Sparkles,
} from 'lucide-react';
import PriorityBadge from './PriorityBadge';
import { rewriteTone } from '../api/client';

export default function ResultCard({ result }) {
  const [copied, setCopied] = useState(false);
  const [replyText, setReplyText] = useState(result?.suggested_response || '');
  const [sent, setSent] = useState(false);
  const [activeTone, setActiveTone] = useState('default');
  const [rewritingTone, setRewritingTone] = useState(false);
  const [escalated, setEscalated] = useState(false);

  useEffect(() => {
    setReplyText(result?.suggested_response || '');
    setActiveTone('default');
    setEscalated(false);
  }, [result]);

  if (!result) return null;

  const handleToneChange = async (tone) => {
    if (activeTone === tone || rewritingTone) return;
    setActiveTone(tone);
    setRewritingTone(true);
    try {
      const res = await rewriteTone(replyText || result.suggested_response, tone, result.category);
      if (res?.rewritten_response) {
        setReplyText(res.rewritten_response);
      }
    } catch (e) {
      console.error('Tone rewrite failed:', e);
    } finally {
      setRewritingTone(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(replyText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {}
  };

  const handleSend = () => {
    setSent(true);
    setTimeout(() => setSent(false), 3000);
  };

  const priorityGradient = {
    Urgent: 'linear-gradient(90deg, #ff3b30, #ff6961, #ff9500)',
    High: 'linear-gradient(90deg, #ff9500, #ffb340, #ffcc00)',
    Medium: 'linear-gradient(90deg, #ffcc00, #ffd426, #30d158)',
    Low: 'linear-gradient(90deg, #30d158, #34c759, #0071e3)',
  }[result.priority] || 'linear-gradient(90deg, #0071e3, #2997ff)';

  const confStyle = {
    High: { color: 'var(--low)', bg: 'var(--low-bg)' },
    Medium: { color: 'var(--medium)', bg: 'var(--medium-bg)' },
    Low: { color: 'var(--text-tertiary)', bg: 'var(--bg-tertiary)' },
  }[result.confidence] || { color: 'var(--low)', bg: 'var(--low-bg)' };

  return (
    <div
      className="glass-card mb-8 overflow-hidden anim-fade-in-up relative"
      style={{ animationFillMode: 'forwards' }}
    >
      {/* Priority accent stripe */}
      <div className="h-[3px] w-full" style={{ background: priorityGradient }} />

      <div className="p-6 sm:p-8">
        {/* ── Badge Row ─────────────────────────────────── */}
        <div className="flex flex-wrap items-center gap-2.5 mb-6">
          {/* Category */}
          <span
            className="inline-flex items-center gap-[6px] px-2.5 py-[5px] rounded-[8px] text-[12px] font-semibold"
            style={{
              background: 'var(--accent-ultra-light)',
              color: 'var(--accent)',
              border: '1px solid var(--border-secondary)',
            }}
          >
            <Layers className="w-3.5 h-3.5" />
            {result.category}
          </span>

          {/* Priority */}
          <PriorityBadge priority={result.priority} size="md" />

          {/* Confidence */}
          <span
            className="inline-flex items-center gap-[5px] px-2.5 py-[4px] rounded-[8px] text-[11px] font-medium"
            style={{
              background: confStyle.bg,
              color: confStyle.color,
              border: '1px solid var(--border-secondary)',
            }}
          >
            {result.confidence} confidence
          </span>

          {/* Sentiment */}
          {result.sentiment && (
            <span
              className="inline-flex items-center gap-[5px] px-2.5 py-[4px] rounded-[8px] text-[11px] font-medium"
              style={{
                background: 'var(--bg-tertiary)',
                color: 'var(--text-secondary)',
                border: '1px solid var(--border-secondary)',
              }}
            >
              <Smile className="w-3 h-3" />
              {result.sentiment}
            </span>
          )}

          {/* Spacer → SLA */}
          {result.estimated_resolution_time && (
            <span
              className="ml-auto inline-flex items-center gap-[5px] text-[11px] font-medium"
              style={{ color: 'var(--text-tertiary)' }}
            >
              <Clock className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
              SLA: <strong style={{ color: 'var(--text-primary)' }}>{result.estimated_resolution_time}</strong>
            </span>
          )}
        </div>

        {/* ── Smart Escalation Alert Banner ─────────────── */}
        {result.risk_warning && (
          <div
            className="rounded-[16px] p-4 mb-6 anim-slide-down border transition-all"
            style={{
              background: 'linear-gradient(135deg, rgba(255, 149, 0, 0.08), rgba(255, 59, 48, 0.05))',
              borderColor: 'rgba(255, 149, 0, 0.25)',
            }}
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{ background: 'rgba(255, 149, 0, 0.15)', color: '#ff9500' }}
                >
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-[11px] font-bold text-[#ff9500] uppercase tracking-wide">
                      Risk Detection & Smart Escalation
                    </span>
                    {result.recommended_routing && (
                      <span
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-full border"
                        style={{
                          background: 'rgba(255, 149, 0, 0.12)',
                          color: '#ff9500',
                          borderColor: 'rgba(255, 149, 0, 0.25)',
                        }}
                      >
                        {result.recommended_routing}
                      </span>
                    )}
                  </div>
                  <p className="text-[12px] leading-relaxed text-[var(--text-secondary)]">
                    {result.risk_warning}
                  </p>
                </div>
              </div>

              {/* Escalate button */}
              <button
                type="button"
                onClick={() => setEscalated(true)}
                disabled={escalated}
                className="self-end sm:self-center flex-shrink-0 text-[11px] font-semibold px-3 py-1.5 rounded-xl border transition-all active:scale-95"
                style={{
                  background: escalated ? 'rgba(48, 209, 88, 0.12)' : 'rgba(255, 59, 48, 0.10)',
                  borderColor: escalated ? 'rgba(48, 209, 88, 0.3)' : 'rgba(255, 59, 48, 0.25)',
                  color: escalated ? 'var(--low)' : 'var(--urgent)',
                }}
              >
                {escalated ? '✓ Escalated to Lead' : 'Escalate Ticket'}
              </button>
            </div>
          </div>
        )}

        {/* ── Reasoning ─────────────────────────────────── */}
        <div
          className="rounded-[14px] p-4 mb-6"
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-secondary)',
          }}
        >
          <div className="flex items-start gap-3">
            <div
              className="w-8 h-8 rounded-[8px] flex items-center justify-center flex-shrink-0 mt-0.5"
              style={{
                background: 'rgba(255, 149, 0, 0.10)',
                border: '1px solid rgba(255, 149, 0, 0.12)',
              }}
            >
              <Lightbulb className="w-4 h-4" style={{ color: '#ff9500' }} />
            </div>
            <div>
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.06em] mb-1"
                style={{ color: 'var(--text-tertiary)' }}
              >
                Priority Reasoning
              </p>
              <p
                className="text-[13px] leading-[1.65]"
                style={{ color: 'var(--text-secondary)' }}
              >
                {result.reasoning}
              </p>
            </div>
          </div>
        </div>

        {/* ── Drafted Response ──────────────────────────── */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3">
            <p
              className="text-[11px] font-semibold uppercase tracking-[0.08em] flex items-center gap-2"
              style={{ color: 'var(--text-tertiary)' }}
            >
              <MessageSquareText className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
              AI-Drafted Response
            </p>

            {/* Tone Selector & Copy Button Bar */}
            <div className="flex items-center justify-between sm:justify-end gap-2 flex-wrap">
              <div className="flex items-center gap-1">
                <span className="text-[10px] font-semibold text-[var(--text-quaternary)] mr-0.5">Tone:</span>
                <button
                  type="button"
                  onClick={() => handleToneChange('empathetic')}
                  disabled={rewritingTone}
                  className="text-[11px] font-semibold px-2 py-0.5 rounded-md border transition-all active:scale-95"
                  style={{
                    background: activeTone === 'empathetic' ? 'var(--accent-ultra-light)' : 'var(--surface-secondary)',
                    borderColor: activeTone === 'empathetic' ? 'var(--accent)' : 'var(--border-secondary)',
                    color: activeTone === 'empathetic' ? 'var(--accent)' : 'var(--text-tertiary)',
                  }}
                >
                  🤝 Empathetic
                </button>
                <button
                  type="button"
                  onClick={() => handleToneChange('concise')}
                  disabled={rewritingTone}
                  className="text-[11px] font-semibold px-2 py-0.5 rounded-md border transition-all active:scale-95"
                  style={{
                    background: activeTone === 'concise' ? 'var(--accent-ultra-light)' : 'var(--surface-secondary)',
                    borderColor: activeTone === 'concise' ? 'var(--accent)' : 'var(--border-secondary)',
                    color: activeTone === 'concise' ? 'var(--accent)' : 'var(--text-tertiary)',
                  }}
                >
                  ⚡ Concise
                </button>
                <button
                  type="button"
                  onClick={() => handleToneChange('technical')}
                  disabled={rewritingTone}
                  className="text-[11px] font-semibold px-2 py-0.5 rounded-md border transition-all active:scale-95"
                  style={{
                    background: activeTone === 'technical' ? 'var(--accent-ultra-light)' : 'var(--surface-secondary)',
                    borderColor: activeTone === 'technical' ? 'var(--accent)' : 'var(--border-secondary)',
                    color: activeTone === 'technical' ? 'var(--accent)' : 'var(--text-tertiary)',
                  }}
                >
                  🛠️ Technical
                </button>
                {rewritingTone && (
                  <span className="text-[10px] text-[var(--accent)] font-medium animate-pulse ml-1">
                    Rewriting...
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleCopy}
                className="btn-ghost"
                style={{ padding: '4px 10px', fontSize: '11px' }}
              >
              {copied ? (
                <>
                  <Check className="w-3 h-3" style={{ color: 'var(--low)' }} />
                  <span style={{ color: 'var(--low)' }}>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>

        <textarea
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            rows={4}
            className="w-full resize-none outline-none font-sans transition-all duration-300"
            style={{
              background: 'var(--surface-elevated)',
              border: '1px solid var(--border-primary)',
              borderRadius: 'var(--radius-md)',
              padding: '14px 16px',
              fontSize: '13px',
              lineHeight: '1.75',
              color: 'var(--text-primary)',
              boxShadow: 'var(--shadow-xs)',
            }}
            onFocus={(e) => {
              e.target.style.borderColor = 'var(--border-focus)';
              e.target.style.boxShadow = 'var(--shadow-glow)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = 'var(--border-primary)';
              e.target.style.boxShadow = 'var(--shadow-xs)';
            }}
          />

          {/* Actions Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4">
            <div
              className="flex items-center gap-1.5 text-[11px]"
              style={{ color: 'var(--text-quaternary)' }}
            >
              <Bot className="w-3.5 h-3.5" style={{ color: 'var(--accent)', opacity: 0.7 }} />
              {result.source === 'groq' && 'Groq · Qwen 3.8 27B'}
              {result.source === 'gemini' && 'Gemini · 2.5 Flash'}
              {(result.source === 'fallback' || result.source === 'heuristic-fallback') && 'SupportIQ Heuristic'}
              {!['groq', 'gemini', 'fallback', 'heuristic-fallback'].includes(result.source) && (result.source || 'SupportIQ')}
              {result.cached && (
                <span style={{ color: 'var(--low)', marginLeft: 4, fontWeight: 600 }}>· cached</span>
              )}
            </div>

            <button
              type="button"
              onClick={handleSend}
              disabled={sent}
              className="btn-primary w-full sm:w-auto"
              style={sent ? {
                background: 'linear-gradient(135deg, #30d158, #34c759)',
                boxShadow: '0 4px 14px rgba(48, 209, 88, 0.30)',
              } : undefined}
            >
              {sent ? (
                <>
                  <Check className="w-4 h-4" />
                  Reply Dispatched
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Send to Customer
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          {/* Dispatch toast */}
          {sent && (
            <div
              className="mt-3 px-4 py-3 rounded-[12px] flex items-center gap-2.5 text-[12px] font-medium anim-slide-down"
              style={{
                background: 'var(--low-bg)',
                border: '1px solid rgba(48, 209, 88, 0.15)',
                color: 'var(--low)',
              }}
            >
              <Check className="w-4 h-4 flex-shrink-0" />
              Draft response dispatched to customer support thread.
            </div>
          )}
        </div>

        {/* ── Tags ──────────────────────────────────────── */}
        {result.tags && result.tags.length > 0 && (
          <div
            className="flex items-center gap-2 mt-6 pt-5 flex-wrap"
            style={{ borderTop: '1px solid var(--border-secondary)' }}
          >
            <Tag className="w-3 h-3 flex-shrink-0" style={{ color: 'var(--text-quaternary)' }} />
            {result.tags.map((t, i) => (
              <span
                key={i}
                className="font-mono text-[10px] font-medium px-2 py-[3px] rounded-md"
                style={{
                  background: 'var(--bg-secondary)',
                  color: 'var(--text-tertiary)',
                  border: '1px solid var(--border-secondary)',
                }}
              >
                {t}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
