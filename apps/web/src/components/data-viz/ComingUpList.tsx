import type { Event } from '@golf-sim/shared';

import { Card } from '../primitives/Card';

type ComingUpListProps = {
  events: Event[];
};

export function ComingUpList({ events }: ComingUpListProps) {
  const upcoming = events.slice(0, 3);

  return (
    <Card className="p-0 overflow-hidden h-full">
      <div className="px-5 pt-5 pb-3">
        <h2 className="text-sm uppercase tracking-[0.14em] text-ink-tertiary font-medium">
          Coming Up
        </h2>
      </div>
      {upcoming.length === 0 ? (
        <p className="px-5 pb-5 text-ink-tertiary text-sm">Schedule is complete.</p>
      ) : (
        <ul className="divide-y divide-[color:var(--color-hairline)]">
          {upcoming.map((ev) => (
            <li key={ev.id} className="px-5 py-3">
              <p className="text-sm text-ink-primary">{ev.name}</p>
              <p className="text-xs text-ink-tertiary tabular">
                {new Date(ev.startsAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                })}
              </p>
              <p className="text-xs text-ink-secondary mt-1">
                {ev.playerQualified
                  ? ev.playerQualificationReason ?? 'Qualified'
                  : 'Not currently qualified'}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
