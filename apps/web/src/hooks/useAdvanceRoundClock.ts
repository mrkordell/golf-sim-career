import { useMutation, useQueryClient } from '@tanstack/react-query';

import { advanceRoundClock } from '../api/events';

/**
 * Advance the server's event_round.startedAt so that "now" corresponds to
 * the supplied wall clock (defaults to the player's own tee time).
 *
 * On success, writes the fresh EventDetail into every cache that reads it
 * (current + keyed-by-id) and invalidates bootstrap so the state resolver
 * picks up the new window.
 */
export function useAdvanceRoundClock(eventId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (args: { roundNumber: number; toWallClock?: string }) =>
      advanceRoundClock(eventId, args.roundNumber, args.toWallClock),
    onSuccess: (fresh) => {
      queryClient.setQueryData(['event', eventId], fresh);
      queryClient.setQueryData(['currentEvent'], fresh);
      void queryClient.invalidateQueries({ queryKey: ['bootstrap'] });
      void queryClient.invalidateQueries({ queryKey: ['eventBriefing', eventId] });
    },
  });
}
