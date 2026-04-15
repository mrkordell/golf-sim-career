import { Link } from '@tanstack/react-router';
import type { EventResultEntry } from '@golf-sim/shared';

import { ScoreValue } from '../primitives/ScoreValue';
import { formatMoney } from '../../lib/format';

type HistoryListProps = {
  rows: EventResultEntry[];
};

export function HistoryList({ rows }: HistoryListProps) {
  if (rows.length === 0) {
    return (
      <div className="card-surface p-6 text-ink-tertiary text-sm">
        Completed events will appear here as your season progresses.
      </div>
    );
  }
  return (
    <ul className="grid gap-3">
      {rows.map((row) => (
        <li key={row.eventId}>
          <Link
            to="/events/$eventId/recap"
            params={{ eventId: row.eventId }}
            className="card-surface p-4 flex items-center gap-4 focus-ring hover:bg-surface-2/60 transition-colors"
          >
            <div className="text-xs text-ink-tertiary tabular w-24 shrink-0">
              {new Date(row.completedAt).toLocaleDateString()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-ink-primary truncate">
                {row.eventName}
              </p>
              <p className="text-xs text-ink-tertiary truncate">
                {row.tourName} · {row.courseName}
              </p>
            </div>
            <div className="flex items-center gap-6 tabular text-sm">
              <div className="text-right">
                <p className="text-[11px] uppercase tracking-[0.14em] text-ink-tertiary">
                  Finish
                </p>
                <p className="text-ink-primary font-semibold">
                  T{row.playerFinishPosition}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[11px] uppercase tracking-[0.14em] text-ink-tertiary">
                  To par
                </p>
                <ScoreValue
                  value={row.playerScoreToPar}
                  className="font-semibold"
                />
              </div>
              <div className="text-right">
                <p className="text-[11px] uppercase tracking-[0.14em] text-ink-tertiary">
                  Points
                </p>
                <p className="text-ink-primary">{row.playerPoints}</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] uppercase tracking-[0.14em] text-ink-tertiary">
                  Earnings
                </p>
                <p className="text-ink-primary">
                  {formatMoney(row.playerEarnings)}
                </p>
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
