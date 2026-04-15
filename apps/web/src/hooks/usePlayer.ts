import { useQuery } from '@tanstack/react-query';

import { fetchPlayer, fetchScoringHistory } from '../api/player';

export function usePlayer() {
  return useQuery({ queryKey: ['player'], queryFn: fetchPlayer });
}

export function useScoringHistory(enabled = true) {
  return useQuery({
    queryKey: ['scoringHistory'],
    queryFn: fetchScoringHistory,
    enabled,
  });
}
