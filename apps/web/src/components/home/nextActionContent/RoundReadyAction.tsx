import type { EventDetail } from '@golf-sim/shared';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';

import { Button } from '../../primitives/Button';
import { SimulateTeeTimeTakeover } from '../../reveals/SimulateTeeTimeTakeover';
import { NextActionCard } from '../NextActionCard';

type Props = {
  event: EventDetail;
  roundNumber: 1 | 2 | 3 | 4;
};

function teeTimeAsDate(slot: string | null, reference: Date): Date | null {
  if (!slot) return null;
  const [hh, mm] = slot.split(':').map(Number);
  const midnight = new Date(reference);
  midnight.setHours(0, 0, 0, 0);
  return new Date(midnight.getTime() + (hh * 60 + mm) * 60_000);
}

export function RoundReadyAction({ event, roundNumber }: Props) {
  const { event: e, course, player } = event;
  const schedule = player.schedule.find((s) => s.roundNumber === roundNumber);
  const teeTime = schedule?.teeTimeSlot ?? null;
  const [takeoverOpen, setTakeoverOpen] = useState(false);

  const now = new Date();
  const teeTimeDate = teeTimeAsDate(
    teeTime,
    event.currentRoundStartedAt ? new Date(event.currentRoundStartedAt) : now,
  );
  const canSimulate =
    event.currentRoundStartedAt !== null &&
    teeTimeDate !== null &&
    teeTimeDate.getTime() > now.getTime();

  return (
    <>
      <NextActionCard
        eyebrow={`Round ${roundNumber}${teeTime ? ` · Tees off ${teeTime}` : ''}`}
        headline={`Start Round ${roundNumber}.`}
        meta={
          <>
            <span>{course.name}</span>
            <span className="text-ink-tertiary">·</span>
            <span>Par {course.par}</span>
            <span className="text-ink-tertiary">·</span>
            <span>{e.conditionsLabel}</span>
          </>
        }
        cta={
          <>
            <Link to="/events/$eventId/card" params={{ eventId: e.id }}>
              <Button>Start Round {roundNumber}</Button>
            </Link>
            {canSimulate ? (
              <Button variant="secondary" onClick={() => setTakeoverOpen(true)}>
                Simulate to tee time
              </Button>
            ) : (
              <Link to="/events/$eventId/preview" params={{ eventId: e.id }}>
                <Button variant="secondary">Review briefing</Button>
              </Link>
            )}
          </>
        }
      />
      <SimulateTeeTimeTakeover
        event={event}
        roundNumber={roundNumber}
        open={takeoverOpen}
        onOpenChange={setTakeoverOpen}
      />
    </>
  );
}
