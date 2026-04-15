import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { EventDetail, LeaderboardEntry } from '@golf-sim/shared';

type ChipKind = 'eagle' | 'birdie' | 'par' | 'bogey' | 'double';

export type ScoreChipEvent = {
  id: string;
  competitorId: string;
  competitorName: string;
  holeIndex: number;
  strokes: number;
  par: number;
  delta: number;
  kind: ChipKind;
  tickIndex: number;
};

export type TickerState = {
  tickIndex: number;
  virtualWallClock: Date;
  leaderboard: LeaderboardEntry[];
  visibleChips: ScoreChipEvent[];
  isPaused: boolean;
  isComplete: boolean;
  progress: number; // 0..1
};

const TICK_COUNT = 8;
const DURATION_MS = 4000;
const CHIP_DWELL_MS = 1500;
const CHIP_DWELL_EAGLE_MS = 2200;
const CHIPS_PER_TICK = 3;
const MAX_VISIBLE_CHIPS = 3;

const HOLE_MINUTES = 14;
const FIRST_TEE_MINUTES = 7 * 60;

function slotToMinutes(slot: string): number {
  const [hh, mm] = slot.split(':').map(Number);
  return hh * 60 + mm;
}

/**
 * Mirror of domain `thruHoleAtTime`. `startedAt` is the 07:00 group's
 * tee-off wall clock; group-at-slot tees off at startedAt + (slot - 07:00).
 */
function thruHolesFor(
  slot: string | null,
  startedAt: Date,
  wallClock: Date,
): number {
  if (!slot) return 0;
  const offsetMs = (slotToMinutes(slot) - FIRST_TEE_MINUTES) * 60_000;
  const teeOff = new Date(startedAt.getTime() + offsetMs);
  const elapsedMs = wallClock.getTime() - teeOff.getTime();
  if (elapsedMs <= 0) return 0;
  const thru = Math.floor(elapsedMs / 60_000 / HOLE_MINUTES);
  return Math.min(Math.max(thru, 0), 18);
}

function classifyDelta(delta: number): ChipKind {
  if (delta <= -2) return 'eagle';
  if (delta === -1) return 'birdie';
  if (delta === 0) return 'par';
  if (delta === 1) return 'bogey';
  return 'double';
}

function dramaScore(kind: ChipKind): number {
  switch (kind) {
    case 'eagle':
      return 100;
    case 'double':
      return 80;
    case 'birdie':
      return 60;
    case 'bogey':
      return 30;
    default:
      return 10;
  }
}

type Options = {
  event: EventDetail;
  targetWallClock: Date;
  holePars: number[];
  reducedMotion?: boolean;
  onComplete?: () => void;
};

export function useTickerAnimation({
  event,
  targetWallClock,
  holePars,
  reducedMotion = false,
  onComplete,
}: Options) {
  // Semantics: startedAt is the 07:00 group's tee-off wall-clock. If the
  // round hasn't started server-side, treat `now` as the first-tee wall so
  // the simulation begins with the whole field about to tee off.
  const startWallClock = useMemo(() => new Date(), []);
  const startedAt = useMemo(() => {
    return event.currentRoundStartedAt
      ? new Date(event.currentRoundStartedAt)
      : startWallClock;
  }, [event.currentRoundStartedAt, startWallClock]);

  // Field dataset snapshot.
  const fieldSnapshot = useMemo(
    () =>
      event.leaderboard.map((entry) => ({
        competitorId: entry.competitorId,
        competitorName: entry.competitorName,
        isHuman: entry.isHuman,
        slot: entry.currentRoundTeeTimeSlot,
        fullHoleScores: entry.currentRoundFullHoleScores ?? [],
        entry,
      })),
    [event.leaderboard],
  );

  const tickCount = reducedMotion ? 1 : TICK_COUNT;
  const tickDurationMs = reducedMotion ? 500 : DURATION_MS / tickCount;

  const virtualAtTick = useCallback(
    (tick: number) => {
      const frac = Math.min(1, Math.max(0, tick / tickCount));
      const delta =
        targetWallClock.getTime() - startWallClock.getTime();
      return new Date(startWallClock.getTime() + delta * frac);
    },
    [startWallClock, targetWallClock, tickCount],
  );

  const [tickIndex, setTickIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [chips, setChips] = useState<ScoreChipEvent[]>([]);
  const prevRevealRef = useRef<Map<string, number>>(new Map());

  // Derive leaderboard at the current tick's virtual wall-clock.
  const virtualWallClock = virtualAtTick(tickIndex);
  const currentLeaderboard = useMemo<LeaderboardEntry[]>(() => {
    const derived = fieldSnapshot.map((c) => {
      const thru = c.isHuman
        ? Math.min(c.entry.currentRoundHoleScores.length, 18)
        : thruHolesFor(c.slot, startedAt, virtualWallClock);
      const revealed = c.fullHoleScores.slice(
        0,
        Math.min(thru, c.fullHoleScores.length),
      );
      const scoreTodayToPar =
        revealed.length === 0
          ? null
          : revealed.reduce(
              (acc, strokes, i) => acc + (strokes - (holePars[i] ?? 4)),
              0,
            );

      // Preserve prior-round totals from the underlying entry.
      const priorToPar = c.entry.rounds
        .slice(0, Math.max(0, c.entry.thruRound))
        .reduce<number>((acc, r) => acc + (r ?? 0), 0);
      const effectiveTotal = priorToPar + (scoreTodayToPar ?? 0);

      return {
        ...c.entry,
        thruHole: revealed.length,
        currentRoundHoleScores: revealed,
        scoreTodayToPar,
        totalScoreToPar: effectiveTotal,
      } as LeaderboardEntry;
    });
    derived.sort((a, b) => {
      if (a.totalScoreToPar !== b.totalScoreToPar) {
        return a.totalScoreToPar - b.totalScoreToPar;
      }
      return a.competitorName < b.competitorName ? -1 : 1;
    });
    return derived.map((e, i) => ({ ...e, position: i + 1 }));
  }, [fieldSnapshot, virtualWallClock, startedAt, holePars]);

  // Detect newly-revealed holes between ticks and push chips.
  useEffect(() => {
    if (reducedMotion) return;
    const next = new Map<string, number>();
    const newEvents: ScoreChipEvent[] = [];
    for (const c of fieldSnapshot) {
      if (c.isHuman) continue;
      const thru = thruHolesFor(c.slot, startedAt, virtualWallClock);
      next.set(c.competitorId, thru);
      const prev = prevRevealRef.current.get(c.competitorId) ?? 0;
      for (let h = prev + 1; h <= Math.min(thru, c.fullHoleScores.length); h += 1) {
        const strokes = c.fullHoleScores[h - 1];
        const par = holePars[h - 1] ?? 4;
        const delta = strokes - par;
        const kind = classifyDelta(delta);
        newEvents.push({
          id: `${c.competitorId}-${h}-${tickIndex}`,
          competitorId: c.competitorId,
          competitorName: c.competitorName,
          holeIndex: h,
          strokes,
          par,
          delta,
          kind,
          tickIndex,
        });
      }
    }
    prevRevealRef.current = next;

    if (newEvents.length === 0) return;
    newEvents.sort((a, b) => dramaScore(b.kind) - dramaScore(a.kind));
    const picked = newEvents.slice(0, CHIPS_PER_TICK);

    setChips((current) => {
      const combined = [...current, ...picked];
      // Cap visible to MAX_VISIBLE_CHIPS (queue newer on top, drop oldest if over).
      if (combined.length <= MAX_VISIBLE_CHIPS) return combined;
      return combined.slice(combined.length - MAX_VISIBLE_CHIPS);
    });

    // Schedule chip removal.
    const timers = picked.map((chip) => {
      const dwell =
        chip.kind === 'eagle' ? CHIP_DWELL_EAGLE_MS : CHIP_DWELL_MS;
      return window.setTimeout(() => {
        setChips((current) => current.filter((c) => c.id !== chip.id));
      }, dwell);
    });
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tickIndex]);

  // Advance ticks on an interval.
  useEffect(() => {
    if (isPaused || isComplete) return;
    if (tickIndex >= tickCount) {
      setIsComplete(true);
      onComplete?.();
      return;
    }
    const timer = window.setTimeout(() => {
      setTickIndex((i) => i + 1);
    }, tickDurationMs);
    return () => window.clearTimeout(timer);
  }, [tickIndex, tickCount, tickDurationMs, isPaused, isComplete, onComplete]);

  const pause = useCallback(() => setIsPaused(true), []);
  const resume = useCallback(() => setIsPaused(false), []);
  const skipToEnd = useCallback(() => {
    setTickIndex(tickCount);
  }, [tickCount]);

  const progress = Math.min(1, tickIndex / tickCount);

  return {
    state: {
      tickIndex,
      virtualWallClock,
      leaderboard: currentLeaderboard,
      visibleChips: chips,
      isPaused,
      isComplete,
      progress,
    } as TickerState,
    pause,
    resume,
    skipToEnd,
    startWallClock,
    targetWallClock,
  };
}
