import { useMemo } from 'react';
import type { StandingsEntry } from '@golf-sim/shared';

import { useDashboardData } from './useDashboardData';

/**
 * Thin wrapper around useDashboardData that derives standings-specific views
 * (money list ordering, card-status zone data). Reuses existing query keys,
 * so no additional network traffic.
 */
export function useStandingsData() {
  const { bootstrap, standings, careerStatus, results, isLoading, error } =
    useDashboardData();

  const derived = useMemo(() => {
    const pointsList: StandingsEntry[] = standings?.leaderboard ?? [];

    const moneyList = [...pointsList].sort(
      (left, right) =>
        right.earnings - left.earnings ||
        right.points - left.points ||
        left.competitorName.localeCompare(right.competitorName),
    );

    const human = pointsList.find((entry) => entry.isHuman) ?? null;
    const humanMoneyRank = (() => {
      const idx = moneyList.findIndex((entry) => entry.isHuman);
      return idx === -1 ? null : idx + 1;
    })();

    const scheduleLength = bootstrap?.schedule.length ?? 0;
    const completedCount = results?.results.length ?? 0;
    const remainingEvents =
      scheduleLength > 0 ? Math.max(scheduleLength - completedCount, 0) : null;

    const fieldSize = pointsList.length;

    return {
      pointsList,
      moneyList,
      human,
      humanMoneyRank,
      remainingEvents,
      fieldSize,
    };
  }, [standings, bootstrap, results]);

  return {
    bootstrap,
    standings,
    careerStatus,
    results,
    isLoading,
    error,
    ...derived,
  };
}
