import type { EventDetail, LeaderboardEntry } from '@golf-sim/shared';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';

import { useEvent } from '../../hooks/useEvent';
import { formatToPar } from '../../lib/format';
import { PlayerDrawer } from '../event/leaderboard/PlayerDrawer';
import { Chip } from '../primitives/Chip';
import { ScoreValue } from '../primitives/ScoreValue';

type Props = {
  event: EventDetail;
  /**
   * Polling behavior for the embedded fetch. Defaults to `'live'` (30s while
   * a round is in-flight) so the Career Hub auto-refreshes. The live-round
   * card passes `'off'` because hole-submits already seed a fresh
   * EventDetail into the shared cache — no polling needed.
   */
  polling?: 'live' | 'off';
};

const VISIBLE_TOP = 15;

type DisplayRow =
  | { kind: 'entry'; entry: LeaderboardEntry }
  | { kind: 'separator' };

function buildRows(entries: LeaderboardEntry[]): DisplayRow[] {
  const top = entries.slice(0, VISIBLE_TOP);
  const human = entries.find((e) => e.isHuman) ?? null;
  const humanInTop = human ? top.some((e) => e.isHuman) : false;

  const rows: DisplayRow[] = top.map((entry) => ({ kind: 'entry' as const, entry }));
  if (human && !humanInTop) {
    rows.push({ kind: 'separator' });
    rows.push({ kind: 'entry' as const, entry: human });
  }
  return rows;
}

function thruLabel(entry: LeaderboardEntry): string {
  if (entry.status === 'cut') return 'CUT';
  if (entry.thruHole === 0) return entry.currentRoundTeeTimeSlot ?? '—';
  if (entry.thruHole === 18) return 'F';
  return `thru ${entry.thruHole}`;
}

/**
 * Embedded leaderboard for the Career Hub. Top 15 + pinned player row when
 * outside the cut. Live cells pulse while competitors are in-flight. Every
 * row is a portal into the player drawer.
 */
export function LiveLeaderboardPanel({ event: eventProp, polling = 'live' }: Props) {
  // Share the event cache with the rest of the app. When polling is on we
  // refetch every 30s while in-flight; when off we just subscribe to the
  // cache so the panel refreshes synchronously whenever another caller
  // (e.g. useSubmitHole) seeds a fresh EventDetail.
  const { event: polled } = useEvent(
    eventProp.event.id,
    polling === 'live' ? { polling: 'live' } : {},
  );
  const event = polled ?? eventProp;
  const [selected, setSelected] = useState<LeaderboardEntry | null>(null);
  const rows = buildRows(event.leaderboard);
  const isLive = event.event.status === 'in_progress';
  const showCutChip = event.cutlineScoreToPar !== null;

  const isPreStart =
    event.event.status === 'scheduled' ||
    (isLive && event.leaderboard.every((e) => e.thruHole === 0 && e.totalScoreToPar === 0));

  return (
    <section aria-label="Live leaderboard" className="card-surface p-5 flex flex-col gap-3">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-ink-secondary">
            Leaderboard
          </h2>
          {isLive ? (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-brand-400">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-brand-500 animate-pulse motion-reduce:animate-none" />
              LIVE
            </span>
          ) : null}
        </div>
        {showCutChip ? (
          <Chip className="text-[11px] tabular-nums">
            Cut {formatToPar(event.cutlineScoreToPar)}
          </Chip>
        ) : null}
      </header>

      {isPreStart ? (
        <p className="text-sm text-ink-tertiary py-6 text-center">
          Field tees off soon.
        </p>
      ) : (
        <ul className="flex flex-col">
          {rows.map((row, idx) => {
            if (row.kind === 'separator') {
              return (
                <li
                  key={`sep-${idx}`}
                  className="h-6 flex items-center justify-center text-ink-tertiary text-xs"
                  aria-hidden
                >
                  · · ·
                </li>
              );
            }
            const entry = row.entry;
            const isLeader = entry.position === 1;
            const isHuman = entry.isHuman;
            const cut = entry.status === 'cut';
            const rowIsLive = isLive && entry.thruHole > 0 && entry.thruHole < 18;
            const borderClass = isHuman
              ? 'border-l-2 border-brand-500'
              : isLeader
                ? 'border-l-2 border-gold-500'
                : 'border-l-2 border-transparent';
            const bgClass = isHuman ? 'bg-surface-2' : 'hover:bg-surface-2/50';
            return (
              <li key={entry.competitorId}>
                <button
                  type="button"
                  onClick={() => setSelected(entry)}
                  className={`focus-ring w-full grid grid-cols-[32px_minmax(0,1fr)_64px_70px_64px] items-center gap-2 px-2 py-1.5 text-sm rounded-md transition-colors ${bgClass} ${borderClass}`}
                >
                  <span
                    className={`font-mono tabular-nums text-xs ${
                      isLeader ? 'text-gold-500 font-semibold' : 'text-ink-tertiary'
                    } ${cut ? 'line-through' : ''}`}
                  >
                    {entry.position}
                  </span>
                  <span
                    className={`truncate text-left ${
                      isHuman ? 'font-semibold text-ink-primary' : 'text-ink-primary'
                    } ${cut ? 'text-ink-tertiary' : ''}`}
                  >
                    {entry.competitorName}
                  </span>
                  <span className="text-right">
                    <ScoreValue value={entry.scoreTodayToPar ?? null} />
                  </span>
                  <span
                    className={`text-right text-xs tabular-nums ${
                      rowIsLive ? 'text-brand-400' : 'text-ink-tertiary'
                    }`}
                  >
                    {thruLabel(entry)}
                  </span>
                  <span className="text-right font-semibold">
                    <ScoreValue value={entry.totalScoreToPar} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <footer className="pt-2 border-t border-hairline">
        <Link
          to="/events/$eventId/leaderboard"
          params={{ eventId: event.event.id }}
          className="focus-ring text-sm text-brand-400 hover:text-brand-300"
        >
          See full leaderboard →
        </Link>
      </footer>

      <PlayerDrawer entry={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
