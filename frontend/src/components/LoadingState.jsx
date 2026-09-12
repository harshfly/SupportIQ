import React, { useState, useEffect } from 'react';
import { BrainCircuit, Sparkles, MessageSquareText } from 'lucide-react';

const STEPS = [
  { icon: BrainCircuit, text: 'Reading customer intent & sentiment' },
  { icon: Sparkles, text: 'Scoring urgency & priority level' },
  { icon: MessageSquareText, text: 'Composing empathetic response draft' },
];

export default function LoadingState() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStep((p) => (p < STEPS.length - 1 ? p + 1 : p));
    }, 800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="glass-card p-6 sm:p-8 mb-8 anim-scale-in overflow-hidden relative"
      style={{ animationFillMode: 'forwards' }}
    >
      {/* Animated top bar */}
      <div className="absolute top-0 left-0 right-0 h-[2px] overflow-hidden">
        <div
          className="h-full"
          style={{
            background: 'linear-gradient(90deg, var(--accent), #5e5ce6, var(--accent))',
            backgroundSize: '200% 100%',
            animation: 'shimmer 1.5s linear infinite',
          }}
        />
      </div>

      <div className="flex flex-col items-center text-center pt-2">
        {/* Orbiting Icon */}
        <div className="relative w-14 h-14 mb-5">
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: 'linear-gradient(135deg, var(--accent), #5e5ce6)',
              opacity: 0.12,
              animation: 'gentlePulse 2s ease-in-out infinite',
            }}
          />
          <div
            className="absolute inset-[4px] rounded-full flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, var(--accent), #5e5ce6)',
              boxShadow: '0 4px 16px rgba(0, 113, 227, 0.30)',
            }}
          >
            <Sparkles className="w-6 h-6 text-white" />
          </div>
        </div>

        <h3
          className="text-[15px] font-semibold tracking-[-0.02em] mb-1.5"
          style={{ color: 'var(--text-primary)' }}
        >
          AI Triage in Progress
        </h3>
        <p
          className="text-[13px] mb-6"
          style={{ color: 'var(--text-secondary)' }}
        >
          {STEPS[step].text}...
        </p>

        {/* Step progress dots */}
        <div className="flex items-center gap-2 mb-6">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className="rounded-full transition-all duration-500"
              style={{
                width: i <= step ? '28px' : '8px',
                height: '5px',
                background: i <= step ? 'var(--accent)' : 'var(--border-primary)',
              }}
            />
          ))}
        </div>

        {/* Skeleton */}
        <div
          className="w-full pt-5 space-y-3"
          style={{ borderTop: '1px solid var(--border-secondary)' }}
        >
          <div className="flex gap-2.5">
            <div className="h-6 rounded-full anim-shimmer" style={{ width: '80px', background: 'var(--bg-tertiary)' }} />
            <div className="h-6 rounded-full anim-shimmer" style={{ width: '64px', background: 'var(--bg-tertiary)' }} />
            <div className="h-6 rounded-full anim-shimmer" style={{ width: '90px', background: 'var(--bg-tertiary)' }} />
          </div>
          <div className="h-3.5 rounded-lg anim-shimmer" style={{ width: '70%', background: 'var(--bg-tertiary)' }} />
          <div className="h-16 rounded-xl anim-shimmer" style={{ width: '100%', background: 'var(--bg-tertiary)', opacity: 0.6 }} />
        </div>
      </div>
    </div>
  );
}
