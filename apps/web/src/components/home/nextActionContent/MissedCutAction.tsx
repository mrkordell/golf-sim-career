import type { Event as EventSummary, EventDetail } from '@golf-sim/shared';
import { Link } from '@tanstack/react-router';

import { Button } from '../../primitives/Button';
import { NextActionCard } from '../NextActionCard';

type Props = {
  event: EventDetail;
  nextEvent: EventSummary | null;
};

export function MissedCutAction({ event, nextEvent }: Props) {
  const { event: e } = event;
  return (
    <NextActionCard
      eyebrow="Missed cut"
      headline="That one hurt."
      meta={<span>Shake it off. The weekend plays without you.</span>}
      cta={
        <>
          {nextEvent ? (
            <Link to="/events/$eventId/preview" params={{ eventId: nextEvent.id }}>
              <Button>Skip to next event</Button>
            </Link>
          ) : null}
          <Link to="/events/$eventId/leaderboard" params={{ eventId: e.id }}>
            <Button variant={nextEvent ? 'secondary' : 'primary'}>
              Watch the weekend
            </Button>
          </Link>
        </>
      }
    />
  );
}
