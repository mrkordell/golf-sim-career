import type { EventDetail } from '@golf-sim/shared';
import { Link } from '@tanstack/react-router';

import { Chip } from '../primitives/Chip';

type TournamentContextStripProps = {
  event: EventDetail;
};

const DAY_LABELS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function statusLabel(event: EventDetail): string {
  const e = event.event;
  if (e.status === 'completed') return 'COMPLETED';
  if (e.status === 'in_progress') return `Round ${event.currentRound} of 4`;
  // scheduled
  const start = new Date(e.startsAt);
  return `Tees off ${DAY_LABELS[start.getDay()]}`;
}

function purseLabel(purse: number): string {
  if (purse >= 1_000_000) return `$${Math.round(purse / 100_000) / 10}M`;
  if (purse >= 1_000) return `$${Math.round(purse / 1_000)}K`;
  return `$${purse}`;
}

/**
 * Anchor row at the top of the Career Hub when the player has an active event.
 * Pure context — no actions. Click routes into the event for deeper screens.
 */
export function TournamentContextStrip({ event }: TournamentContextStripProps) {
  const { event: e, course } = event;
  return (
    <Link
      to="/events/$eventId"
      params={{ eventId: e.id }}
      className="focus-ring card-surface flex items-center gap-3 px-5 py-3 hover:bg-surface-2/60 transition-colors"
      aria-label={`Open ${e.name}`}
    >
      <Chip className="uppercase tracking-wider text-[10px]">
        {e.isMajor ? 'Major' : e.eventType.replace(/_/g, ' ')}
      </Chip>
      <span className="text-sm font-semibold text-ink-primary truncate">{e.name}</span>
      <span className="text-ink-tertiary">·</span>
      <span className="text-sm text-ink-secondary tabular-nums">{statusLabel(event)}</span>
      <span className="hidden md:inline text-ink-tertiary">·</span>
      <span className="hidden md:inline text-sm text-ink-tertiary">Par {course.par}</span>
      <span className="hidden md:inline text-ink-tertiary">·</span>
      <span className="hidden md:inline text-sm text-ink-tertiary tabular-nums">
        {purseLabel(e.purse)}
      </span>
      <span className="ml-auto text-xs text-ink-tertiary">View event →</span>
    </Link>
  );
}
