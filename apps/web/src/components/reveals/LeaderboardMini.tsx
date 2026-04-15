import { useEffect, useRef } from 'react';

import type { LeaderboardEntry } from '@golf-sim/shared';

import { formatToPar } from '../../lib/format';

type Props = {
  leaderboard: LeaderboardEntry[];
  highlightHumanId?: string;
};

/**
 * Top 10 mini-leaderboard. Uses FLIP via `Element.animate()` so row order
 * transitions look continuous when positions reshuffle between ticks.
 */
export function LeaderboardMini({ leaderboard }: Props) {
  const rowsRef = useRef<Map<string, HTMLLIElement>>(new Map());
  const lastRectsRef = useRef<Map<string, DOMRect>>(new Map());

  const top10 = leaderboard.slice(0, 10);

  useEffect(() => {
    const nextRects = new Map<string, DOMRect>();
    rowsRef.current.forEach((el, id) => {
      nextRects.set(id, el.getBoundingClientRect());
    });
    const prevRects = lastRectsRef.current;
    prevRects.forEach((prev, id) => {
      const next = nextRects.get(id);
      const el = rowsRef.current.get(id);
      if (!next || !el) return;
      const dy = prev.top - next.top;
      if (Math.abs(dy) < 1) return;
      try {
        el.animate(
          [
            { transform: `translateY(${dy}px)` },
            { transform: 'translateY(0)' },
          ],
          { duration: 420, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)' },
        );
      } catch {
        // Element.animate might be unavailable in very old browsers; noop.
      }
    });
    lastRectsRef.current = nextRects;
  }, [top10]);

  return (
    <ul className="flex flex-col text-sm">
      {top10.map((entry) => (
        <li
          key={entry.competitorId}
          ref={(el) => {
            if (el) rowsRef.current.set(entry.competitorId, el);
            else rowsRef.current.delete(entry.competitorId);
          }}
          className={`h-8 grid grid-cols-[28px_minmax(0,1fr)_48px_42px] items-center gap-2 px-2 rounded-md tabular-nums text-ink-primary ${
            entry.isHuman ? 'bg-brand-500/15 border border-brand-500/30' : ''
          }`}
        >
          <span className="text-ink-tertiary text-xs">{entry.position}</span>
          <span className="truncate">{entry.competitorName}</span>
          <span
            className={
              entry.totalScoreToPar < 0
                ? 'text-brand-400'
                : entry.totalScoreToPar > 0
                  ? 'text-amber-400'
                  : 'text-ink-secondary'
            }
          >
            {formatToPar(entry.totalScoreToPar)}
          </span>
          <span className="text-ink-tertiary text-xs">
            {entry.thruHole === 18 ? 'F' : entry.thruHole > 0 ? entry.thruHole : '—'}
          </span>
        </li>
      ))}
    </ul>
  );
}
