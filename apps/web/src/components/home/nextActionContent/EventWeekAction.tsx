import type { Event as EventSummary } from '@golf-sim/shared';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';

import { useDashboardData } from '../../../hooks/useDashboardData';
import { Button } from '../../primitives/Button';
import { SimulateTeeTimeTakeover } from '../../reveals/SimulateTeeTimeTakeover';
import { NextActionCard } from '../NextActionCard';

type Props = {
  event: EventSummary;
  hoursUntilFirstTee: number;
};

function formatCountdown(hours: number): string {
  if (hours < 1) return 'Less than an hour to first tee';
  if (hours < 24) return `${Math.round(hours)}h until first tee`;
  const days = Math.floor(hours / 24);
  const rem = Math.round(hours - days * 24);
  return `${days}d ${rem}h until first tee`;
}

export function EventWeekAction({ event, hoursUntilFirstTee }: Props) {
  const [takeoverOpen, setTakeoverOpen] = useState(false);
  const { currentEvent } = useDashboardData();
  const detail = currentEvent && currentEvent.event.id === event.id ? currentEvent : null;
  const canSimulate =
    detail !== null &&
    hoursUntilFirstTee <= 4 &&
    detail.currentRoundStartedAt === null;

  return (
    <>
      <NextActionCard
        eyebrow="Event week"
        headline="Read the briefing."
        meta={<span className="tabular-nums">{formatCountdown(hoursUntilFirstTee)}</span>}
        cta={
          <>
            <Link to="/events/$eventId/preview" params={{ eventId: event.id }}>
              <Button>Review briefing</Button>
            </Link>
            {canSimulate ? (
              <Button variant="secondary" onClick={() => setTakeoverOpen(true)}>
                Simulate to tee time
              </Button>
            ) : null}
          </>
        }
      />
      {detail ? (
        <SimulateTeeTimeTakeover
          event={detail}
          roundNumber={1}
          open={takeoverOpen}
          onOpenChange={setTakeoverOpen}
        />
      ) : null}
    </>
  );
}
