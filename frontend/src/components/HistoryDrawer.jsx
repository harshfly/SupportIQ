import React from 'react';
import { History, Trash2, ChevronRight } from 'lucide-react';
import PriorityBadge from './PriorityBadge';

export default function HistoryDrawer({ history, onSelectHistoryItem, onClearHistory }) {
  if (!history || history.length === 0) return null;

  return (
    <div
      className="glass-card overflow-hidden mb-8 anim-fade-in"
      style={{ animationFillMode: 'forwards' }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-6 py-4"
        style={{ borderBottom: '1px solid var(--border-secondary)' }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-7 h-7 rounded-[8px] flex items-center justify-center"
            style={{ background: 'var(--accent-ultra-light)' }}
          >
            <History className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
          </div>
          <span
            className="text-[13px] font-semibold tracking-[-0.01em]"
            style={{ color: 'var(--text-primary)' }}
          >
            Recent Activity
          </span>
          <span
            className="text-[11px] font-medium px-1.5 py-[2px] rounded-md"
            style={{
              background: 'var(--bg-tertiary)',
              color: 'var(--text-tertiary)',
            }}
          >
            {history.length}
          </span>
        </div>
        <button
          type="button"
          onClick={onClearHistory}
          className="flex items-center gap-1 text-[11px] font-medium transition-colors duration-200"
          style={{ color: 'var(--text-quaternary)' }}
          onMouseEnter={(e) => e.currentTarget.style.color = 'var(--urgent)'}
          onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-quaternary)'}
        >
          <Trash2 className="w-3 h-3" />
          Clear
        </button>
      </div>

      {/* Items */}
      <div className="divide-y" style={{ borderColor: 'var(--border-secondary)' }}>
        {history.slice(0, 5).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectHistoryItem(item)}
            className="w-full text-left flex items-center justify-between gap-3 px-6 py-3.5 transition-colors duration-200 group"
            style={{ background: 'transparent' }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'var(--accent-ultra-light)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span
                  className="text-[12px] font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {item.result.category}
                </span>
                <PriorityBadge priority={item.result.priority} size="sm" />
                <span
                  className="text-[10px] font-medium"
                  style={{ color: 'var(--text-quaternary)' }}
                >
                  {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <p
                className="text-[11px] truncate leading-relaxed"
                style={{ color: 'var(--text-tertiary)' }}
              >
                {item.text}
              </p>
            </div>
            <ChevronRight
              className="w-4 h-4 flex-shrink-0 transition-all duration-200"
              style={{ color: 'var(--text-quaternary)', opacity: 0.5 }}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
