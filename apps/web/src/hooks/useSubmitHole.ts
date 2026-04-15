import { useMutation, useQueryClient } from '@tanstack/react-query';

import { submitHole } from '../api/events';

type SubmitHoleVars = {
  roundNumber: number;
  holeIndex: number;
  strokes: number;
};

/**
 * Posts a single hole score and seeds the event cache so the scorecard,
 * leaderboard, and briefing all reflect the new thru-hole immediately.
 */
export function useSubmitHole(eventId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ roundNumber, holeIndex, strokes }: SubmitHoleVars) =>
      submitHole(eventId, roundNumber, holeIndex, strokes),
    onSuccess: (fresh) => {
      queryClient.setQueryData(['event', eventId], fresh);
      void queryClient.invalidateQueries({ queryKey: ['event', eventId] });
      void queryClient.invalidateQueries({ queryKey: ['eventBriefing', eventId] });
      void queryClient.invalidateQueries({ queryKey: ['bootstrap'] });
      void queryClient.invalidateQueries({ queryKey: ['currentEvent'] });
      void queryClient.invalidateQueries({ queryKey: ['standings'] });
    },
  });
}
