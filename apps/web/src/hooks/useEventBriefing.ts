import { useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchEventBriefing } from '../api/events';

/**
 * Focused fetch of /briefing — used only when a consumer (e.g. CopySetupButton)
 * needs the snapshot-stable `gsproSetupText`. The preview tab itself relies on
 * the event detail payload to avoid a second initial round-trip.
 *
 * TODO: if a standalone briefing view is built, flip `enabled` to true at the
 * route level so the data is prefetched for the whole page.
 */
export function useEventBriefing(eventId: string, enabled = false) {
  const query = useQuery({
    queryKey: ['eventBriefing', eventId],
    queryFn: () => fetchEventBriefing(eventId),
    enabled: enabled && Boolean(eventId),
  });

  return {
    briefing: query.data,
    isLoading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: query.refetch,
  };
}

/**
 * Imperative fetch helper — reads from cache when warm, otherwise hits the
 * network. Handy for the copy-to-clipboard flow where we don't want to fire
 * the request until the user clicks.
 */
export function useBriefingFetcher(eventId: string) {
  const queryClient = useQueryClient();

  return () =>
    queryClient.fetchQuery({
      queryKey: ['eventBriefing', eventId],
      queryFn: () => fetchEventBriefing(eventId),
    });
}
