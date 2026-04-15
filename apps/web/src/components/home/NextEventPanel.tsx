import type { Event as EventSummary } from '@golf-sim/shared';
import { Link } from '@tanstack/react-router';

import { Button } from '../primitives/Button';
import { Chip } from '../primitives/Chip';

type Props = {
  event: EventSummary;
  daysUntil: number;
};

function purseLabel(purse: number): string {
  if (purse >= 1_000_000) return `$${Math.round(purse / 100_000) / 10}M`;
  if (purse >= 1_000) return `$${Math.round(purse / 1_000)}K`;
  return `$${purse}`;
}

function startLabel(daysUntil: number, startsAt: string): string {
  if (daysUntil === 0) return 'Today';
  if (daysUntil === 1) return 'Tomorrow';
  if (daysUntil <= 7) return `In ${daysUntil} days`;
  return new Date(startsAt).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Hero-style next event card shown on between-events home. Full-width,
 * ~280px tall, primary CTA into the briefing.
 */
export function NextEventPanel({ event, daysUntil }: Props) {
  return (
    <section
      aria-label="Next event"
      className="card-surface min-h-[280px] p-6 md:p-8 flex flex-col justify-between gap-5"
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Chip className="text-[10px] uppercase tracking-wider">
            {event.isMajor ? 'Major' : event.eventType.replace(/_/g, ' ')}
          </Chip>
          <span className="text-[11px] uppercase tracking-[0.18em] text-ink-tertiary">
            Next on tour · {startLabel(daysUntil, event.startsAt)}
          </span>
        </div>
        <h2 className="text-3xl md:text-4xl font-semibold text-ink-primary leading-tight">
          {event.name}
        </h2>
        <div className="flex flex-wrap items-center gap-3 text-sm text-ink-secondary">
          <span className="tabular-nums">Field of {event.fieldSize}</span>
          <span className="text-ink-tertiary">·</span>
          <span className="tabular-nums">Purse {purseLabel(event.purse)}</span>
          {event.playerQualificationReason ? (
            <>
              <span className="text-ink-tertiary">·</span>
              <span>{event.playerQualificationReason}</span>
            </>
          ) : null}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Link to="/events/$eventId/preview" params={{ eventId: event.id }}>
          <Button>Preview event</Button>
        </Link>
        <Link to="/schedule">
          <Button variant="secondary">View schedule</Button>
        </Link>
      </div>
    </section>
  );
}
