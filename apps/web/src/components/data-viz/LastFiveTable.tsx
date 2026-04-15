import type { EventResultEntry } from '@golf-sim/shared';
import { Link } from '@tanstack/react-router';

import { Card } from '../primitives/Card';
import { ScoreValue } from '../primitives/ScoreValue';
import { formatMoney } from '../../lib/format';

type LastFiveTableProps = {
  results: EventResultEntry[];
};

export function LastFiveTable({ results }: LastFiveTableProps) {
  const rows = results.slice(0, 5);

  return (
    <Card className="p-0 overflow-hidden">
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        <h2 className="text-sm uppercase tracking-[0.14em] text-ink-tertiary font-medium">
          Last 5 Events
        </h2>
      </div>
      {rows.length === 0 ? (
        <p className="px-5 pb-5 text-ink-tertiary text-sm">
          Your finished events will appear here.
        </p>
      ) : (
        <div className="divide-y divide-[color:var(--color-hairline)]">
          <div className="grid grid-cols-[90px_1fr_60px_70px_80px_100px] gap-3 px-5 py-2 text-[11px] uppercase tracking-wider text-ink-tertiary">
            <span>Date</span>
            <span>Event</span>
            <span className="text-right">Finish</span>
            <span className="text-right">Score</span>
            <span className="text-right">Points</span>
            <span className="text-right">Earnings</span>
          </div>
          {rows.map((r) => (
            <Link
              key={r.eventId}
              to="/events/$eventId/recap"
              params={{ eventId: r.eventId }}
              className="grid grid-cols-[90px_1fr_60px_70px_80px_100px] gap-3 px-5 py-3 items-center hover:bg-surface-2 focus-ring transition-colors"
            >
              <span className="text-sm text-ink-secondary tabular">
                {new Date(r.completedAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
              <span className="text-sm text-ink-primary truncate">
                {r.eventName}
                <span className="block text-xs text-ink-tertiary truncate">{r.courseName}</span>
              </span>
              <span className="text-right text-sm text-ink-primary tabular">
                {r.playerFinishPosition}
              </span>
              <span className="text-right text-sm">
                <ScoreValue value={r.playerScoreToPar} />
              </span>
              <span className="text-right text-sm text-ink-primary tabular">{r.playerPoints}</span>
              <span className="text-right text-sm text-ink-secondary tabular">
                {formatMoney(r.playerEarnings)}
              </span>
            </Link>
          ))}
        </div>
      )}
    </Card>
  );
}
