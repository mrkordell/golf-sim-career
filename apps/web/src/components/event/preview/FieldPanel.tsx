import type { EventDetail } from '@golf-sim/shared';

import { Card } from '../../primitives/Card';

type FieldPanelProps = {
  event: EventDetail;
};

export function FieldPanel({ event }: FieldPanelProps) {
  const topFive = event.leaderboard.slice(0, 5);

  return (
    <Card>
      <p className="text-[11px] uppercase tracking-wider text-ink-tertiary">Field</p>
      <p className="text-lg font-semibold text-ink-primary mt-1 tabular">
        {event.event.fieldSize} players
      </p>
      {topFive.length === 0 ? (
        <p className="text-sm text-ink-tertiary mt-2">
          Field will be announced at first tee-off.
        </p>
      ) : (
        <ul className="mt-3 flex flex-col gap-1 text-sm">
          {topFive.map((entry) => (
            <li key={entry.competitorId} className="text-ink-secondary">
              {entry.competitorName}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
