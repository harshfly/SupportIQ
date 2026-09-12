import React, { useState } from 'react';
import { X, Sparkles, AlertCircle, FileText, User, Tag, Zap } from 'lucide-react';

const QUICK_TEMPLATES = [
  {
    label: '💳 Dispute Threat',
    sender: 'David Vance',
    subject: 'Disputing charges with my bank',
    body: 'I was charged twice for annual plan renewal and your support team has not replied in 4 days. If this $240 charge is not reversed by 5 PM today, I am calling my credit card company to initiate a formal chargeback dispute.',
    priority: 'Urgent',
  },
  {
    label: '🔒 Account Compromise',
    sender: 'Elena Rostova',
    subject: 'Unauthorized MFA prompt and session lock',
    body: 'I just received 3 push notifications for two-factor authentication logins that I never triggered. It looks like someone has my primary password and is attempting to access my billing settings. Please lock my account now.',
    priority: 'Urgent',
  },
  {
    label: '🚨 Production 504 Outage',
    sender: 'DevOps Lead - Apex Corp',
    subject: 'All API webhooks failing with 504 Gateway Timeout',
    body: 'Our production webhook ingestion pipeline is failing on all endpoints since 11:30 AM with HTTP 504 Gateway Timeout. 15,000 active transactions are stalled in queue. This is a critical enterprise blocker, please escalate immediately.',
    priority: 'High',
  },
  {
    label: '✨ Custom Feature',
    sender: 'Samantha Lee',
    subject: 'Request: Multi-agent Slack notifications',
    body: 'Would love to see native Slack webhook notifications whenever an urgent priority ticket is assigned to our support group. Are there plans to support this in the upcoming Q3 roadmap?',
    priority: 'Low',
  },
];

export default function NewTicketModal({ isOpen, onClose, onSubmitTicket }) {
  const [sender, setSender] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleApplyTemplate = (tmpl) => {
    setSender(tmpl.sender);
    setSubject(tmpl.subject);
    setBody(tmpl.body);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!sender.trim()) {
      setError('Please provide a customer name.');
      return;
    }
    if (!subject.trim()) {
      setError('Please enter a ticket subject.');
      return;
    }
    if (!body.trim() || body.trim().length < 10) {
      setError('Please write at least 10 characters describing the customer issue.');
      return;
    }

    const initials = sender
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'CU';

    const colors = ['#0071e3', '#5e5ce6', '#ff9500', '#30d158', '#bf5af2', '#ff3b30'];
    const avatarColor = colors[Math.floor(Math.random() * colors.length)];

    const newTicket = {
      id: `custom-${Date.now()}`,
      sender: sender.trim(),
      initials,
      avatarColor,
      subject: subject.trim(),
      preview: body.trim().slice(0, 75) + '...',
      body: body.trim(),
      time: 'Just now',
      priority: 'Urgent',
    };

    onSubmitTicket(newTicket);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-md transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div
        className="relative w-full max-w-xl glass-card rounded-[22px] p-6 sm:p-7 z-10 shadow-2xl anim-scale-in border border-[var(--border-secondary)]"
        style={{
          background: 'var(--surface-elevated)',
          color: 'var(--text-primary)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-[var(--border-secondary)]">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, var(--accent), #5e5ce6)',
                boxShadow: '0 2px 10px rgba(0,113,227,0.3)',
              }}
            >
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-[16px] font-bold tracking-tight">Create Custom Ticket</h3>
              <p className="text-[11px] text-[var(--text-tertiary)]">
                Input any customer scenario to test real-time AI triage & routing
              </p>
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

        {/* Quick Autofill Templates */}
        <div className="mb-5">
          <span className="text-[11px] font-semibold text-[var(--text-quaternary)] uppercase tracking-wider block mb-2">
            Quick Scenarios (One-Click Test)
          </span>
          <div className="flex flex-wrap gap-2">
            {QUICK_TEMPLATES.map((tmpl, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleApplyTemplate(tmpl)}
                className="text-[11px] font-medium px-2.5 py-1.5 rounded-lg border border-[var(--border-secondary)] bg-[var(--surface-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-all active:scale-95"
              >
                {tmpl.label}
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="text-[12px] font-semibold text-[var(--text-secondary)] block mb-1">
                Customer Name
              </label>
              <input
                type="text"
                placeholder="e.g. Sarah Jenkins"
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl text-[13px] outline-none border border-[var(--border-primary)] bg-[var(--surface-secondary)] text-[var(--text-primary)] focus:border-[var(--accent)] transition-all"
              />
            </div>
            <div>
              <label className="text-[12px] font-semibold text-[var(--text-secondary)] block mb-1">
                Subject Line
              </label>
              <input
                type="text"
                placeholder="e.g. Cannot access account"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl text-[13px] outline-none border border-[var(--border-primary)] bg-[var(--surface-secondary)] text-[var(--text-primary)] focus:border-[var(--accent)] transition-all"
              />
            </div>
          </div>

          <div>
            <label className="text-[12px] font-semibold text-[var(--text-secondary)] block mb-1">
              Ticket Message Content
            </label>
            <textarea
              rows={4}
              placeholder="Paste or write the customer's email, chat, or support ticket message..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl text-[13px] leading-relaxed outline-none border border-[var(--border-primary)] bg-[var(--surface-secondary)] text-[var(--text-primary)] focus:border-[var(--accent)] transition-all resize-none"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-2.5 rounded-lg bg-[var(--urgent-bg)] border border-red-500/20 text-red-500 text-[12px]">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--border-secondary)]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary flex items-center gap-2 text-[12px] px-5 py-2.5"
            >
              <Zap className="w-3.5 h-3.5" />
              Triage with AI
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
