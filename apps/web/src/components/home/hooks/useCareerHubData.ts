import { useMemo } from 'react';
import type {
  CareerStatus,
  Event as EventSummary,
  EventDetail,
  EventResultEntry,
  ImportRecord,
  StandingsEntry,
  StandingsResponse,
} from '@golf-sim/shared';

import { useDashboardData } from '../../../hooks/useDashboardData';

export type SeasonRegionData = {
  cardPosition: number | null;
  safeLine: number;
  points: number;
  pointsRank: number | null;
  fieldSize: number | null;
  earnings: number;
  moneyRank: number | null;
  lastFive: EventResultEntry[];
  eventsRemaining: number;
};

export type CareerHubData = {
  isLoading: boolean;
  error: string | null;
  bootstrapReady: boolean;
  currentEvent: EventDetail | null;
  upcoming: EventSummary[];
  nextEvent: EventSummary | null;
  recentResults: EventResultEntry[];
  season: SeasonRegionData;
  imports: ImportRecord[];
  careerStatus: CareerStatus | null;
};

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function computeSeasonData(
  standings: StandingsResponse | undefined,
  careerStatus: CareerStatus | null,
  results: EventResultEntry[],
  upcoming: EventSummary[],
): SeasonRegionData {
  const leaderboard = standings?.leaderboard ?? [];
  const humanStanding: StandingsEntry | null =
    leaderboard.find((l) => l.isHuman) ?? null;
  const fieldSize = leaderboard.length || null;

  const moneyList = [...leaderboard].sort(
    (a, b) => b.earnings - a.earnings || b.points - a.points,
  );
  const moneyRankIdx = moneyList.findIndex((e) => e.isHuman);
  const moneyRank = moneyRankIdx === -1 ? null : moneyRankIdx + 1;

  const lastFive = [...results]
    .sort(
      (a, b) =>
        new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
    )
    .slice(0, 5);

  return {
    cardPosition: careerStatus?.currentStandingPosition ?? null,
    safeLine: careerStatus?.targetLine ?? 125,
    points: humanStanding?.points ?? 0,
    pointsRank: humanStanding?.position ?? null,
    fieldSize,
    earnings: humanStanding?.earnings ?? 0,
    moneyRank,
    lastFive,
    eventsRemaining: upcoming.length,
  };
}

/**
 * Composes every region's data for the Career Hub home. Wraps the shared
 * dashboard fetch and derives per-region slices so regions stay dumb.
 */
export function useCareerHubData(): CareerHubData {
  const { bootstrap, currentEvent, standings, careerStatus, results, imports, isLoading, error } =
    useDashboardData();

  const now = Date.now();

  const upcoming = useMemo<EventSummary[]>(() => {
    if (!bootstrap) return [];
    return bootstrap.schedule
      .filter((e) => new Date(e.startsAt).getTime() > now)
      .sort(
        (a, b) =>
          new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bootstrap]);

  const recentResults = useMemo<EventResultEntry[]>(() => {
    const entries = results?.results ?? [];
    return [...entries].sort(
      (a, b) =>
        new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
    );
  }, [results]);

  const season = useMemo(
    () => computeSeasonData(standings, careerStatus ?? null, recentResults, upcoming),
    [standings, careerStatus, recentResults, upcoming],
  );

  return {
    isLoading,
    error,
    bootstrapReady: Boolean(bootstrap),
    currentEvent: currentEvent ?? null,
    upcoming,
    nextEvent: upcoming[0] ?? null,
    recentResults,
    season,
    imports: imports?.imports ?? [],
    careerStatus: careerStatus ?? null,
  };
}

export function daysUntil(iso: string, now = new Date()): number {
  return Math.max(
    0,
    Math.round((new Date(iso).getTime() - now.getTime()) / MS_PER_DAY),
  );
}
