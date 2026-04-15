import { useMemo } from 'react';
import type { EventResultEntry } from '@golf-sim/shared';

import { useDashboardData } from './useDashboardData';

type PlayerStats = {
  starts: number;
  cuts: number;
  wins: number;
  top10s: number;
  earnings: number;
  points: number;
  bestFinish: number | null;
  scoringAvg: number | null;
  cutPct: number | null;
  t10Pct: number | null;
  winPct: number | null;
  /** Last 5 finish positions, oldest-first. */
  recentForm: number[];
  /** Per-tour splits keyed by tour name. `null` if only one tour observed. */
  tourSplits: Array<{
    tourName: string;
    starts: number;
    bestFinish: number;
    avgScoreToPar: number;
  }> | null;
};

function computeStats(
  results: EventResultEntry[],
  human: { eventsPlayed: number; cutsMade: number; wins: number; top10s: number; earnings: number; points: number } | null,
): PlayerStats {
  const starts = human?.eventsPlayed ?? results.length;
  const cuts = human?.cutsMade ?? 0;
  const wins = human?.wins ?? 0;
  const top10s = human?.top10s ?? 0;
  const earnings = human?.earnings ?? 0;
  const points = human?.points ?? 0;

  const bestFinish =
    results.length > 0
      ? results.reduce((min, r) => Math.min(min, r.playerFinishPosition), Infinity)
      : null;

  const scoringAvg =
    results.length > 0
      ? results.reduce((sum, r) => sum + r.playerScoreToPar, 0) / results.length
      : null;

  const cutPct = starts > 0 ? (cuts / starts) * 100 : null;
  const t10Pct = starts > 0 ? (top10s / starts) * 100 : null;
  const winPct = starts > 0 ? (wins / starts) * 100 : null;

  // Reverse-chron completedAt; take last 5, oldest-first for chart.
  const sorted = [...results].sort(
    (a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime(),
  );
  const recentForm = sorted.slice(-5).map((r) => r.playerFinishPosition);

  // Per-tour splits only meaningful if more than one tour has appeared.
  const byTour = new Map<string, EventResultEntry[]>();
  for (const r of results) {
    const list = byTour.get(r.tourName) ?? [];
    list.push(r);
    byTour.set(r.tourName, list);
  }
  const tourSplits =
    byTour.size > 1
      ? Array.from(byTour.entries()).map(([tourName, rows]) => ({
          tourName,
          starts: rows.length,
          bestFinish: rows.reduce((m, r) => Math.min(m, r.playerFinishPosition), Infinity),
          avgScoreToPar: rows.reduce((s, r) => s + r.playerScoreToPar, 0) / rows.length,
        }))
      : null;

  return {
    starts,
    cuts,
    wins,
    top10s,
    earnings,
    points,
    bestFinish: bestFinish === Infinity ? null : bestFinish,
    scoringAvg,
    cutPct,
    t10Pct,
    winPct,
    recentForm,
    tourSplits,
  };
}

export function usePlayerData() {
  const { bootstrap, standings, careerStatus, results, isLoading, error } =
    useDashboardData();

  const derived = useMemo(() => {
    const human = standings?.leaderboard.find((l) => l.isHuman) ?? null;
    const playerResults = results?.results ?? [];
    const stats = computeStats(playerResults, human);
    // Reverse-chron for history rendering.
    const historyRows = [...playerResults].sort(
      (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
    );
    return { human, playerResults, stats, historyRows };
  }, [standings, results]);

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
