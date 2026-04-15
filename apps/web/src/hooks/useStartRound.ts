import { useMutation, useQueryClient } from '@tanstack/react-query';

import { startRound } from '../api/events';

/**
 * Flags the start of a round on the backend and seeds the event cache with
 * the updated detail so the card tab can switch immediately to the live view.
 */
export function useStartRound(eventId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (roundNumber: number) => startRound(eventId, roundNumber),
    onSuccess: (fresh) => {
      queryClient.setQueryData(['event', eventId], fresh);
      void queryClient.invalidateQueries({ queryKey: ['eventBriefing', eventId] });
    },
  });
}
