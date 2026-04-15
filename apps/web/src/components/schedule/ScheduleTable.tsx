import type { BootstrapResponse, Event } from '@golf-sim/shared';
import { Link } from '@tanstack/react-router';

import { formatMoney } from '../../lib/format';
import { Chip } from '../primitives/Chip';
import { CompletedPill } from '../primitives/CompletedPill';
import { LivePill } from '../primitives/LivePill';
import { ScheduledPill } from '../primitives/ScheduledPill';
import { QualificationBadge } from './QualificationBadge';
import { ScheduleRow } from './ScheduleRow';

type ScheduleTableProps = {
  events: Event[];
  bootstrap: BootstrapResponse;
  currentEventId: string | null;
};

const columns = ['Date', 'Event', 'Tour', 'Field', 'Purse', 'Status', 'Qualification'];

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

function StatusPill({ status }: { status: Event['status'] }) {
  if (status === 'in_progress') return <LivePill />;
  if (status === 'completed') return <CompletedPill />;
  return <ScheduledPill />;
}

export function ScheduleTable({ events, bootstrap, currentEventId }: ScheduleTableProps) {
  if (events.length === 0) {
    return (
      <div className="card-surface p-8 text-center">
        <p className="text-ink-secondary">Schedule pending. Pull to refresh.</p>
      </div>
    );
  }

  const tourById = new Map(bootstrap.tours.map((t) => [t.id, t.name]));
  const courseById = new Map(bootstrap.courses.map((c) => [c.id, c.name]));

  return (
    <>
      {/* Desktop table */}
      <div className="card-surface hidden md:block overflow-hidden p-0">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-hairline">
              {columns.map((col) => (
                <th
                  key={col}
                  scope="col"
                  className="px-4 py-3 text-left text-[11px] uppercase tracking-[0.12em] text-ink-tertiary font-medium"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <ScheduleRow
                key={event.id}
                event={event}
                courseName={courseById.get(event.courseId)}
                tourName={tourById.get(event.tourId)}
                isCurrent={event.id === currentEventId}
              />
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked cards */}
      <div className="md:hidden grid gap-3">
        {events.map((event) => {
          const isCurrent = event.id === currentEventId;
          return (
            <Link
              key={event.id}
              to="/events/$eventId"
              params={{ eventId: event.id }}
              className={`card-surface focus-ring block ${
                isCurrent ? 'border-l-2 border-l-brand-500 bg-surface-2' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-ink-secondary tabular">
                    {formatDate(event.startsAt)}
                  </p>
                  <h3 className="mt-1 font-semibold text-ink-primary leading-tight">
                    {event.name}
                  </h3>
                  <p className="mt-1 text-xs text-ink-secondary">
                    {courseById.get(event.courseId) ?? ''}
                  </p>
                </div>
                <StatusPill status={event.status} />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Chip>{tourById.get(event.tourId) ?? 'Tour'}</Chip>
                <span className="text-xs text-ink-secondary tabular">
                  {event.fieldSize} players · {formatMoney(event.purse)}
                </span>
              </div>
              <div className="mt-3">
                <QualificationBadge
                  qualified={event.playerQualified}
                  reason={event.playerQualificationReason}
                />
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
