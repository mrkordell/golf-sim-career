import type { EventDetail } from '@golf-sim/shared';

/**
 * Pure punctuation-moment detection. Given the previous EventDetail snapshot
 * and the next one, return zero or more "moments" (birdie/eagle/projected
 * cut) to display. No React, no storage — callers handle lifecycle.
 */

export type BirdieMomentData = {
  kind: 'birdie';
  id: string;
  holeNumber: number;
  roundNumber: number;
};

export type EagleMomentData = {
  kind: 'eagle';
  id: string;
  holeNumber: number;
  roundNumber: number;
  /** "Eagle" for par-2, "Albatross" for par-3, "Condor" for par-4 (very rare). */
  label: 'Eagle' | 'Albatross' | 'Condor';
};

export type ProjectedCutMomentData = {
  kind: 'projected-cut';
  id: string;
  eventId: string;
  roundNumber: number;
};

export type MomentData = BirdieMomentData | EagleMomentData | ProjectedCutMomentData;

export type SeenFlags = {
  hasSeenProjectedCut: (eventId: string, roundNumber: number) => boolean;
};

function momentId(prefix: string, parts: (string | number)[]): string {
  return `${prefix}:${parts.join(':')}`;
}

function eagleLabel(diffFromPar: number): 'Eagle' | 'Albatross' | 'Condor' {
  if (diffFromPar <= -4) return 'Condor';
  if (diffFromPar <= -3) return 'Albatross';
  return 'Eagle';
}

/**
 * Compare two EventDetail snapshots and return any new punctuation moments
 * that fired between them. Intended to be called on every render; the engine
 * passes in its last snapshot and keeps running flags so moments don't
 * re-fire on re-render.
 */
export function detectMoments(
  prev: EventDetail | null,
  next: EventDetail,
  seenFlags: SeenFlags,
): MomentData[] {
  const nextHuman = next.leaderboard.find((l) => l.isHuman);
  if (!nextHuman) return [];

  const nextScores = nextHuman.currentRoundHoleScores;
  const roundNumber = next.currentRound;
  const holePars = next.currentRoundHolePars;

  const prevHuman = prev?.leaderboard.find((l) => l.isHuman) ?? null;
  const prevScores = prevHuman?.currentRoundHoleScores ?? [];
  const prevRound = prev?.currentRound ?? roundNumber;

  // If the round rolled over, treat prev as empty so "first birdie of round"
  // fires correctly on R2+.
  const sameRound = prev !== null && prevRound === roundNumber;
  const prevCount = sameRound ? prevScores.length : 0;
  const nextCount = nextScores.length;

  const moments: MomentData[] = [];

  // Count sub-par holes already in prev window (for first-birdie detection).
  let priorSubPar = 0;
  if (sameRound) {
    for (let i = 0; i < prevCount; i += 1) {
      if (prevScores[i] < holePars[i]) priorSubPar += 1;
    }
  }

  for (let i = prevCount; i < nextCount; i += 1) {
    const strokes = nextScores[i];
    const par = holePars[i];
    const diff = strokes - par;
    const holeNumber = i + 1;

    if (diff <= -2) {
      moments.push({
        kind: 'eagle',
        id: momentId('eagle', [next.event.id, roundNumber, holeNumber]),
        holeNumber,
        roundNumber,
        label: eagleLabel(diff),
      });
    } else if (diff === -1) {
      // Birdie — only emit for the FIRST sub-par hole of this round.
      if (priorSubPar === 0) {
        moments.push({
          kind: 'birdie',
          id: momentId('birdie', [next.event.id, roundNumber, holeNumber]),
          holeNumber,
          roundNumber,
        });
      }
    }

    if (diff < 0) priorSubPar += 1;

    // Projected-to-make-the-cut: fires on posting hole 9 of R2.
    if (roundNumber === 2 && holeNumber === 9) {
      if (!seenFlags.hasSeenProjectedCut(next.event.id, roundNumber)) {
        const projection = projectThroughCut(next, nextScores, holePars);
        const cutline = next.cutlineScoreToPar ?? 1; // +1 heuristic MVP
        if (projection !== null && cutline - projection >= 2) {
          moments.push({
            kind: 'projected-cut',
            id: momentId('projected-cut', [next.event.id, roundNumber]),
            eventId: next.event.id,
            roundNumber,
          });
        }
      }
    }
  }

  return moments;
}

/**
 * Project the player's 36-hole score relative to par assuming the remaining
 * holes of R2 play to par. Returns null if we can't compute (no R1 score).
 */
function projectThroughCut(
  detail: EventDetail,
  r2HoleScores: number[],
  r2HolePars: number[],
): number | null {
  const human = detail.leaderboard.find((l) => l.isHuman);
  if (!human) return null;
  const r1 = human.rounds[0];
  if (r1 === null) return null;
  // r1 is strokes for 18 holes. Convert to to-par using sum of R1 pars — but
  // we only have R2 hole pars in the payload, so use course par as a proxy.
  const r1ToPar = r1 - detail.course.par;

  let r2Strokes = 0;
  let r2ParPrefix = 0;
  for (let i = 0; i < r2HoleScores.length; i += 1) {
    r2Strokes += r2HoleScores[i];
    r2ParPrefix += r2HolePars[i];
  }
  // Assume remaining holes play to par => projected R2 to-par equals the
  // to-par of holes already played.
  const r2ProjectedToPar = r2Strokes - r2ParPrefix;
  return r1ToPar + r2ProjectedToPar;
}

const PROJECTED_CUT_NAMESPACE = 'golf-sim:seen:projectedCut';

function projectedCutStorageKey(eventId: string, roundNumber: number): string {
  return `${PROJECTED_CUT_NAMESPACE}:${eventId}:${roundNumber}`;
}

export function hasSeenProjectedCut(eventId: string, roundNumber: number): boolean {
  try {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(projectedCutStorageKey(eventId, roundNumber)) !== null;
  } catch {
    return false;
  }
}

export function markProjectedCutSeen(eventId: string, roundNumber: number): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(
      projectedCutStorageKey(eventId, roundNumber),
      new Date().toISOString(),
    );
  } catch {
    /* noop */
  }
}
