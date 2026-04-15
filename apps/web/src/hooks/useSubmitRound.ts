import { useMutation, useQueryClient } from '@tanstack/react-query';

import { submitRound } from '../api/events';

/**
 * Posts a round total and invalidates every downstream query that could have
 * moved — keeps the dashboard, rail, and ribbon honest after every submission.
 */
export function useSubmitRound(eventId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (strokes: number) => submitRound(eventId, strokes),
    onSuccess: (fresh) => {
      queryClient.setQueryData(['event', eventId], fresh);
      void queryClient.invalidateQueries({ queryKey: ['event', eventId] });
      void queryClient.invalidateQueries({ queryKey: ['eventBriefing', eventId] });
      void queryClient.invalidateQueries({ queryKey: ['bootstrap'] });
      void queryClient.invalidateQueries({ queryKey: ['currentEvent'] });
      void queryClient.invalidateQueries({ queryKey: ['standings'] });
      void queryClient.invalidateQueries({ queryKey: ['careerStatus'] });
      void queryClient.invalidateQueries({ queryKey: ['eventResults'] });
      void queryClient.invalidateQueries({ queryKey: ['imports'] });
    },
  });
}
