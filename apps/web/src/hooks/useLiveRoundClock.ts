import type { EventDetail } from '@golf-sim/shared';
import { useEffect, useState } from 'react';

/**
 * Ticks a wall clock every 30 seconds while a round is live so dependent
 * components can re-render derived "tee time is now" state and the event
 * query can choose to refetch. We don't refetch here — that's the polling
 * hook's job — but we surface a shouldRefetch hint for components that want
 * to coordinate.
 */
export function useLiveRoundClock(event: EventDetail | undefined) {
  const [wallClock, setWallClock] = useState(() => Date.now());

  const isLive =
    event?.event.status === 'in_progress' &&
    (event.leaderboard.find((l) => l.isHuman)?.thruHole ?? 0) < 18;

  useEffect(() => {
    if (!isLive) return;
    const id = window.setInterval(() => setWallClock(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, [isLive]);

  return { wallClock, shouldRefetch: isLive };
}
