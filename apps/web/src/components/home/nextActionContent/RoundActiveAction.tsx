import type { EventDetail } from '@golf-sim/shared';
import { Link } from '@tanstack/react-router';

import { Button } from '../../primitives/Button';
import { NextActionCard } from '../NextActionCard';

type Props = {
  event: EventDetail;
  roundNumber: 1 | 2 | 3 | 4;
  thruHole: number;
};

export function RoundActiveAction({ event, roundNumber, thruHole }: Props) {
  const { event: e } = event;
  return (
    <NextActionCard
      eyebrow={`Round ${roundNumber} · Thru ${thruHole}`}
      headline="Round in progress."
      meta={<span>Keep posting holes.</span>}
      cta={
        <Link to="/events/$eventId/card" params={{ eventId: e.id }}>
          <Button>Go to card</Button>
        </Link>
      }
    />
  );
}
