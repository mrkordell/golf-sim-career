import type { Event } from '@golf-sim/shared';
import { Link } from '@tanstack/react-router';

import { formatMoney } from '../../lib/format';
import { Chip } from '../primitives/Chip';
import { CompletedPill } from '../primitives/CompletedPill';
import { LivePill } from '../primitives/LivePill';
import { ScheduledPill } from '../primitives/ScheduledPill';
import { QualificationBadge } from './QualificationBadge';

type ScheduleRowProps = {
  event: Event;
  courseName: string | undefined;
  tourName: string | undefined;
  isCurrent: boolean;
};

function StatusPill({ status }: { status: Event['status'] }) {
  if (status === 'in_progress') return <LivePill />;
  if (status === 'completed') return <CompletedPill />;
  return <ScheduledPill />;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function ScheduleRow({ event, courseName, tourName, isCurrent }: ScheduleRowProps) {
  const highlight = isCurrent
    ? 'bg-surface-2 border-l-2 border-brand-500'
    : 'border-l-2 border-transparent hover:bg-surface-2/50';

  return (
    <tr className={`transition-colors ${highlight}`}>
      <td className="px-4 py-3 align-top text-sm text-ink-secondary tabular whitespace-nowrap">
        <Link
          to="/events/$eventId"
          params={{ eventId: event.id }}
          className="focus-ring rounded-sm block"
        >
          {formatDate(event.startsAt)}
        </Link>
      </td>
      <td className="px-4 py-3 align-top">
        <Link
          to="/events/$eventId"
          params={{ eventId: event.id }}
          className="focus-ring block rounded-sm"
        >
          <div className="font-semibold text-ink-primary leading-tight">{event.name}</div>
          {courseName ? (
            <div className="text-xs text-ink-secondary mt-1">{courseName}</div>
          ) : null}
        </Link>
      </td>
      <td className="px-4 py-3 align-top">
        <Chip>{tourName ?? 'Tour'}</Chip>
      </td>
      <td className="px-4 py-3 align-top text-sm text-ink-secondary tabular">
        {event.fieldSize}
      </td>
      <td className="px-4 py-3 align-top text-sm text-ink-secondary tabular">
        {formatMoney(event.purse)}
      </td>
      <td className="px-4 py-3 align-top">
        <StatusPill status={event.status} />
      </td>
      <td className="px-4 py-3 align-top">
        <QualificationBadge
          qualified={event.playerQualified}
          reason={event.playerQualificationReason}
        />
      </td>
    </tr>
  );
}
