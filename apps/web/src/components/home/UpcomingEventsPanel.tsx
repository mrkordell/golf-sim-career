import type { Event as EventSummary } from '@golf-sim/shared';
import { Link } from '@tanstack/react-router';

type Props = {
  events: EventSummary[];
};

function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function UpcomingEventsPanel({ events }: Props) {
  const next3 = events.slice(0, 3);
  return (
    <section aria-label="Upcoming events" className="card-surface p-5 flex flex-col gap-3">
      <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-ink-secondary">
        Upcoming
      </h2>
      {next3.length === 0 ? (
        <p className="text-sm text-ink-tertiary py-4">No events scheduled.</p>
      ) : (
        <ul className="flex flex-col">
          {next3.map((e) => (
            <li key={e.id}>
              <Link
                to="/events/$eventId/preview"
                params={{ eventId: e.id }}
                className="focus-ring grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-3 px-2 py-2 rounded-md hover:bg-surface-2/60 transition-colors text-sm"
              >
                <span className="text-xs tabular-nums text-ink-tertiary">
                  {shortDate(e.startsAt)}
                </span>
                <span className="truncate text-ink-primary">{e.name}</span>
                <span className="text-[10px] uppercase tracking-wider text-ink-tertiary">
                  {e.isMajor ? 'Major' : e.eventType.replace(/_/g, ' ')}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
