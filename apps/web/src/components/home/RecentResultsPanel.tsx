import type { EventResultEntry } from '@golf-sim/shared';
import { Link } from '@tanstack/react-router';

import { formatMoney, formatToPar } from '../../lib/format';

type Props = {
  results: EventResultEntry[];
};

export function RecentResultsPanel({ results }: Props) {
  const last5 = results.slice(0, 5);
  return (
    <section aria-label="Recent results" className="card-surface p-5 flex flex-col gap-3">
      <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-ink-secondary">
        Recent results
      </h2>
      {last5.length === 0 ? (
        <p className="text-sm text-ink-tertiary py-4">
          Complete an event to see results here.
        </p>
      ) : (
        <ul className="flex flex-col">
          {last5.map((r) => (
            <li key={r.eventId}>
              <Link
                to="/events/$eventId/recap"
                params={{ eventId: r.eventId }}
                className="focus-ring grid grid-cols-[40px_minmax(0,1fr)_60px_80px] items-center gap-3 px-2 py-2 rounded-md hover:bg-surface-2/60 transition-colors text-sm"
              >
                <span className="text-xs font-semibold text-ink-primary tabular-nums">
                  T{r.playerFinishPosition}
                </span>
                <span className="truncate text-ink-primary">{r.eventName}</span>
                <span className="text-right text-xs tabular-nums text-ink-tertiary">
                  {formatToPar(r.playerScoreToPar)}
                </span>
                <span className="text-right text-xs tabular-nums text-ink-tertiary">
                  {formatMoney(r.playerEarnings)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
