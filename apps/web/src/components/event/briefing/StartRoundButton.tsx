import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';

import { useEvent } from '../../../hooks/useEvent';
import { useStartRound } from '../../../hooks/useStartRound';
import { Button } from '../../primitives/Button';

type StartRoundButtonProps = {
  eventId: string;
  roundNumber: number;
  disabled?: boolean;
};

/**
 * Kicks off the live round: if the backend hasn't yet flagged this round as
 * started, hit the /start endpoint first; otherwise jump straight to the
 * card tab. Kept as its own wrapper so ViewLeaderboardButton stays a sibling
 * rather than a boolean flag on a generic Button.
 */
export function StartRoundButton({
  eventId,
  roundNumber,
  disabled = false,
}: StartRoundButtonProps) {
  const navigate = useNavigate();
  const { event } = useEvent(eventId);
  const startRound = useStartRound(eventId);
  const [error, setError] = useState<string | null>(null);

  const human = event?.leaderboard.find((l) => l.isHuman);
  // If the player already has progress on this round, skip the start call.
  const alreadyStarted =
    (human?.thruHole ?? 0) > 0 && event?.currentRound === roundNumber;

  async function go() {
    setError(null);
    try {
      if (!alreadyStarted) {
        await startRound.mutateAsync(roundNumber);
      }
      await navigate({ to: '/events/$eventId/card', params: { eventId } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start round.');
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        disabled={disabled || startRound.isPending}
        onClick={() => void go()}
        aria-disabled={disabled}
      >
        {startRound.isPending ? 'Starting…' : `Start Round ${roundNumber}`}
      </Button>
      {error ? (
        <span role="alert" className="text-xs text-over-par">
          {error}
        </span>
      ) : null}
    </div>
  );
}
