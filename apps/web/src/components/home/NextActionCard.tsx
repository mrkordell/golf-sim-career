import type { ReactNode } from 'react';

type NextActionCardProps = {
  eyebrow: ReactNode;
  headline: ReactNode;
  meta?: ReactNode;
  cta: ReactNode;
};

/**
 * Compact next-action card shell. One region among many on the Career Hub —
 * tells the player the single next thing to do, and nothing about projected
 * scores, cut targets, or expected finishes. Drama lives on the leaderboard.
 */
export function NextActionCard({ eyebrow, headline, meta, cta }: NextActionCardProps) {
  return (
    <section
      aria-label="Next action"
      className="card-surface flex min-h-[240px] flex-col justify-between gap-4 p-6"
    >
      <div className="flex flex-col gap-3">
        <p className="text-[11px] uppercase tracking-[0.22em] text-ink-tertiary">{eyebrow}</p>
        <h2 className="text-2xl md:text-3xl font-semibold text-ink-primary leading-tight">
          {headline}
        </h2>
        {meta ? (
          <div className="flex flex-wrap items-center gap-2 text-sm text-ink-tertiary">
            {meta}
          </div>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-3">{cta}</div>
    </section>
  );
}
