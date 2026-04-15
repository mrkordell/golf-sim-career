import type { ReactNode } from 'react';

type PillProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Neutral pill. For status-specific pills use the specialized wrappers
 * (ScheduledPill, LivePill, CompletedPill) rather than a variant flag.
 */
export function Pill({ children, className = '' }: PillProps) {
  return (
    <span className={`pill-base bg-surface-2 text-ink-secondary border border-hairline ${className}`}>
      {children}
    </span>
  );
}
