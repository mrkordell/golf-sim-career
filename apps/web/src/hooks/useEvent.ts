import { useQuery } from '@tanstack/react-query';
import type { EventDetail } from '@golf-sim/shared';

import { fetchEvent } from '../api/events';

type UseEventOptions = {
  /**
   * When `'live'`, the query auto-refetches every 30s while the event is
   * in-progress AND there's an in-flight round (any competitor between 1 and
   * 17 thruHole). Pauses when the tab is hidden to save batteries.
   *
   * Callers that don't care about polling (Layout, preview, recap, card
   * orchestrator) can just omit this option — same shared cache entry either
   * way, keyed by eventId.
   */
  polling?: 'live';
};

/**
 * Shared event fetch — EventLayout and every tab page read the same cache
 * entry. Keyed by eventId so cross-event navigation doesn't flash stale data.
 * Pass `{ polling: 'live' }` from the leaderboard to light up 30s polling.
 */
export function useEvent(eventId: string, options: UseEventOptions = {}) {
  const query = useQuery({
    queryKey: ['event', eventId],
    queryFn: () => fetchEvent(eventId),
    enabled: Boolean(eventId),
    refetchInterval:
      options.polling === 'live'
        ? (q: { state: { data: EventDetail | undefined } }) => {
            const data = q.state.data;
            if (!data) return false;
            if (data.event.status !== 'in_progress') return false;
            const anyInFlight = data.leaderboard.some(
              (entry) => entry.thruHole > 0 && entry.thruHole < 18,
            );
            return anyInFlight ? 30_000 : false;
          }
        : false,
    refetchIntervalInBackground: false,
  });

  return {
    event: query.data,
    isLoading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: query.refetch,
  };
}
