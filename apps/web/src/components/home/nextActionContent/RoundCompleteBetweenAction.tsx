import type { EventDetail } from '@golf-sim/shared';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';

import { Button } from '../../primitives/Button';
import { SimulateTeeTimeTakeover } from '../../reveals/SimulateTeeTimeTakeover';
import { NextActionCard } from '../NextActionCard';

type Props = {
  event: EventDetail;
  roundNumber: 1 | 2 | 3 | 4;
  nextRoundNumber: 2 | 3 | 4;
};

export function RoundCompleteBetweenAction({
  event,
  roundNumber,
  nextRoundNumber,
}: Props) {
  const { event: e } = event;
  const [takeoverOpen, setTakeoverOpen] = useState(false);

  return (
    <>
      <NextActionCard
        eyebrow={`Round ${roundNumber} complete`}
        headline={`Round ${nextRoundNumber} is next.`}
        meta={<span>Simulate ahead, or review the next briefing.</span>}
        cta={
          <>
            <Button onClick={() => setTakeoverOpen(true)}>
              Simulate to Round {nextRoundNumber}
            </Button>
            <Link to="/events/$eventId/preview" params={{ eventId: e.id }}>
              <Button variant="secondary">Review briefing</Button>
            </Link>
          </>
        }
      />
      <SimulateTeeTimeTakeover
        event={event}
        roundNumber={nextRoundNumber}
        open={takeoverOpen}
        onOpenChange={setTakeoverOpen}
      />
    </>
  );
}
