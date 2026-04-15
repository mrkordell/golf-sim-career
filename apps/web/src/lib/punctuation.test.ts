import { describe, expect, test } from 'bun:test';
import type { EventDetail, LeaderboardEntry } from '@golf-sim/shared';

import { detectMoments, type SeenFlags } from './punctuation';

const par4x18 = Array(18).fill(4) as number[];

const neverSeenCut: SeenFlags = { hasSeenProjectedCut: () => false };
const alreadySeenCut: SeenFlags = { hasSeenProjectedCut: () => true };

function makeHuman(scores: number[], rounds: (number | null)[] = [null, null, null, null]): LeaderboardEntry {
  return {
    competitorId: 'h1',
    competitorName: 'You',
    isHuman: true,
    position: 1,
    status: 'active',
    thruRound: 0,
    todayScoreToPar: null,
    totalScoreToPar: 0,
    totalStrokes: 0,
    rounds: rounds as LeaderboardEntry['rounds'],
    thruHole: scores.length,
    scoreTodayToPar: null,
    currentRoundHoleScores: scores,
    currentRoundFullHoleScores: [],
    currentRoundTeeTimeSlot: null,
  };
}

function makeDetail(
  scores: number[],
  opts: {
    currentRound?: number;
    rounds?: (number | null)[];
    cutline?: number | null;
  } = {},
): EventDetail {
  return {
    event: {
      id: 'evt-1',
      seasonId: 's',
      tourId: 't',
      courseId: 'c',
      name: 'Test',
      slug: 't',
      eventType: 'regular',
      status: 'in_progress',
      fieldSize: 120,
      purse: 1_000_000,
      startsAt: '2026-04-20T14:00:00Z',
      endsAt: '2026-04-23T22:00:00Z',
      isMajor: false,
      isElevated: false,
      playerQualified: true,
      playerQualificationReason: null,
      conditionsLabel: 'Calm',
      conditionsModifier: 0,
    },
    course: {
      id: 'c',
      name: 'GC',
      source: 'gspro',
      sourceUrl: 'u',
      gsproCourseName: 'GC',
      par: 72,
      yardage: 7200,
      difficultyRating: 1,
    },
    currentRound: opts.currentRound ?? 1,
    cutlineScoreToPar: opts.cutline ?? null,
    player: {
      competitorId: 'h1',
      competitorName: 'You',
      nextRoundNumber: 1,
      roundsCompleted: 0,
      totalScoreToPar: 0,
      status: 'active',
      qualified: true,
      qualificationReason: null,
      schedule: [],
    },
    leaderboard: [makeHuman(scores, opts.rounds)],
    roundSetups: [],
    currentRoundStartedAt: null,
    currentRoundHolePars: par4x18,
  };
}

describe('detectMoments', () => {
  test('first birdie of round emits a birdie moment', () => {
    const prev = makeDetail([4, 4]);
    const next = makeDetail([4, 4, 3]);
    const m = detectMoments(prev, next, neverSeenCut);
    expect(m.length).toBe(1);
    expect(m[0].kind).toBe('birdie');
  });

  test('subsequent birdie does not re-emit', () => {
    const prev = makeDetail([4, 3, 4]);
    const next = makeDetail([4, 3, 4, 3]);
    const m = detectMoments(prev, next, neverSeenCut);
    expect(m.filter((x) => x.kind === 'birdie').length).toBe(0);
  });

  test('eagle emits with "Eagle" label', () => {
    const prev = makeDetail([4]);
    const next = makeDetail([4, 2]);
    const m = detectMoments(prev, next, neverSeenCut);
    expect(m.length).toBe(1);
    expect(m[0].kind).toBe('eagle');
    if (m[0].kind === 'eagle') expect(m[0].label).toBe('Eagle');
  });

  test('albatross (par - 3) emits with "Albatross" label', () => {
    const prev = makeDetail([4]);
    const next = makeDetail([4, 1]);
    const m = detectMoments(prev, next, neverSeenCut);
    expect(m[0].kind).toBe('eagle');
    if (m[0].kind === 'eagle') expect(m[0].label).toBe('Albatross');
  });

  test('projected cut fires on hole 9 of R2 when comfortably under', () => {
    // R1 = 72 strokes = +0 to course par of 72
    // R2 through 9: all pars (36 strokes, par 36) = 0 to par
    // Projection = 0; cutline = +3; margin = 3 ≥ 2 → fires.
    const prev = makeDetail(Array(8).fill(4), {
      currentRound: 2,
      rounds: [72, null, null, null],
      cutline: 3,
    });
    const next = makeDetail(Array(9).fill(4), {
      currentRound: 2,
      rounds: [72, null, null, null],
      cutline: 3,
    });
    const m = detectMoments(prev, next, neverSeenCut);
    expect(m.some((x) => x.kind === 'projected-cut')).toBe(true);
  });

  test('projected cut does not fire when seen flag set', () => {
    const prev = makeDetail(Array(8).fill(4), {
      currentRound: 2,
      rounds: [72, null, null, null],
      cutline: 3,
    });
    const next = makeDetail(Array(9).fill(4), {
      currentRound: 2,
      rounds: [72, null, null, null],
      cutline: 3,
    });
    const m = detectMoments(prev, next, alreadySeenCut);
    expect(m.some((x) => x.kind === 'projected-cut')).toBe(false);
  });
});
