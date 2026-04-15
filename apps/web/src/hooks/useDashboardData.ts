import { useQuery } from '@tanstack/react-query';

import { fetchBootstrap } from '../api/bootstrap';
import { fetchCareerStatus } from '../api/career';
import { fetchCurrentEvent } from '../api/events';
import { fetchImports } from '../api/imports';
import { fetchResults } from '../api/results';
import { fetchStandings } from '../api/standings';

/**
 * One shared fetch so Dashboard and EventRail read from the same cache.
 * Keyed independently so individual panels stay responsive.
 */
export function useDashboardData() {
  const bootstrap = useQuery({ queryKey: ['bootstrap'], queryFn: fetchBootstrap });
  const currentEvent = useQuery({ queryKey: ['currentEvent'], queryFn: fetchCurrentEvent });
  const standings = useQuery({ queryKey: ['standings'], queryFn: fetchStandings });
  const careerStatus = useQuery({ queryKey: ['careerStatus'], queryFn: fetchCareerStatus });
  const results = useQuery({ queryKey: ['eventResults'], queryFn: fetchResults });
  const imports = useQuery({ queryKey: ['imports'], queryFn: fetchImports });

  const isLoading =
    bootstrap.isLoading ||
    currentEvent.isLoading ||
    standings.isLoading ||
    careerStatus.isLoading ||
    results.isLoading ||
    imports.isLoading;

  const error =
    bootstrap.error ??
    currentEvent.error ??
    standings.error ??
    careerStatus.error ??
    results.error ??
    imports.error ??
    null;

  return {
    bootstrap: bootstrap.data,
    currentEvent: currentEvent.data,
    standings: standings.data,
    careerStatus: careerStatus.data,
    results: results.data,
    imports: imports.data,
    isLoading,
    error: error instanceof Error ? error.message : null,
  };
}
