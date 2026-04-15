import type { Event as EventSummary } from '@golf-sim/shared';
import { Link } from '@tanstack/react-router';

import { Button } from '../../primitives/Button';
import { NextActionCard } from '../NextActionCard';

type Props = {
  nextEvent: EventSummary;
  daysUntil: number;
};

export function BetweenEventsAction({ nextEvent, daysUntil }: Props) {
  return (
    <NextActionCard
      eyebrow={`Off week · ${daysUntil} day${daysUntil === 1 ? '' : 's'} until next start`}
      headline="Rest up. The next one's coming."
      meta={<span>{nextEvent.name}</span>}
      cta={
        <>
          <Link to="/events/$eventId/preview" params={{ eventId: nextEvent.id }}>
            <Button>Preview next event</Button>
          </Link>
          <Link to="/schedule">
            <Button variant="secondary">View schedule</Button>
          </Link>
        </>
      }
    />
  );
}
