import { describe, expect, test } from 'bun:test';

import {
  computeFieldThruFromPlayerThru,
} from './round-clock';
import {
  computeRevealedHoles,
  type RevealCompetitor,
  type RevealContext,
} from './leaderboard-reveal';

/**
 * These tests lock the mental model:
 *   - Groups ahead of the player (earlier tee slot) reveal MORE holes than
 *     the player has posted.
 *   - Groups behind the player (later tee slot) reveal FEWER holes — often 0
 *     for a while, then progressively more as the player advances.
 *   - The player's own group reveals exactly the player's posted count.
 */

const STARTED_AT = new Date(2026, 3, 14, 9, 30, 0);
const WALL_CLOCK = new Date(2026, 3, 14, 11, 0, 0);
const STORED_18 = Array.from({ length: 18 }, (_, i) => 4 + (i % 2)); // arbitrary 4/5 pattern

function ctx(overrides: Partial<RevealContext> = {}): RevealContext {
  return {
    teeTimeByCompetitorId: new Map<string, string>(),
    currentRoundStartedAt: STARTED_AT,
    wallClock: WALL_CLOCK,
    playerThru: 0,
    playerTeeTimeSlot: '09:30',
    playerRoundComplete: false,
    ...overrides,
  };
}

function comp(
  id: string,
  stored: number[] | null = STORED_18,
  isHuman = false,
): RevealCompetitor {
  return { competitorId: id, isHuman, storedHoleScores: stored };
}

describe('computeFieldThruFromPlayerThru — behind-the-player cases', () => {
  // These are called out in the spec as the exact bug area: "groups behind
  // the player" should derive thru=0 for a while, then progressively reveal.

  test('10min behind, playerThru=0 → 0', () => {
    expect(computeFieldThruFromPlayerThru(0, '10:00', '10:10')).toBe(0);
  });

  test('10min behind, playerThru=1 → 0 (still behind by <1 hole)', () => {
    // 1 - 10/14 = 0.286 → floor 0
    expect(computeFieldThruFromPlayerThru(1, '10:00', '10:10')).toBe(0);
  });

  test('10min behind, playerThru=2 → 1 (crossed a hole boundary)', () => {
    // 2 - 10/14 = 1.286 → floor 1
    expect(computeFieldThruFromPlayerThru(2, '10:00', '10:10')).toBe(1);
  });

  test('10min behind, playerThru=3 → 2', () => {
    // 3 - 10/14 = 2.286 → floor 2
    expect(computeFieldThruFromPlayerThru(3, '10:00', '10:10')).toBe(2);
  });

  test('30min behind, playerThru=5 → 2', () => {
    // 5 - 30/14 = 2.857 → floor 2
    expect(computeFieldThruFromPlayerThru(5, '10:00', '10:30')).toBe(2);
  });

  test('30min behind, playerThru=18 → 15', () => {
    // 18 - 30/14 = 15.857 → floor 15
    expect(computeFieldThruFromPlayerThru(18, '10:00', '10:30')).toBe(15);
  });
});

describe('computeRevealedHoles — field-level reveal across a mixed tee-time field', () => {
  // Setup: player in group at 09:30. Field has groups at:
  //   07:00 (150min ahead), 08:00 (90min ahead), 09:00 (30min ahead),
  //   09:30 (player's own group), 09:40 (10min behind),
  //   10:00 (30min behind), 10:30 (60min behind).
  const PLAYER_SLOT = '09:30';
  const teeTimeByCompetitorId = new Map<string, string>([
    ['early-150', '07:00'],
    ['early-90', '08:00'],
    ['early-30', '09:00'],
    ['partner', '09:30'],
    ['late-10', '09:40'],
    ['late-30', '10:00'],
    ['late-60', '10:30'],
  ]);

  function build(playerThru: number) {
    return ctx({
      teeTimeByCompetitorId,
      playerTeeTimeSlot: PLAYER_SLOT,
      playerThru,
    });
  }

  test('playerThru=3: early groups reveal deep; player-slot matches; late groups at 0 until crossed', () => {
    const c = build(3);
    // 07:00: 3 + 150/14 = 13.71 → 13
    expect(computeRevealedHoles(comp('early-150'), c).length).toBe(13);
    // 08:00: 3 + 90/14 = 9.43 → 9
    expect(computeRevealedHoles(comp('early-90'), c).length).toBe(9);
    // 09:00: 3 + 30/14 = 5.14 → 5
    expect(computeRevealedHoles(comp('early-30'), c).length).toBe(5);
    // 09:30: 3
    expect(computeRevealedHoles(comp('partner'), c).length).toBe(3);
    // 09:40: 3 - 10/14 = 2.29 → 2
    expect(computeRevealedHoles(comp('late-10'), c).length).toBe(2);
    // 10:00: 3 - 30/14 = 0.86 → 0
    expect(computeRevealedHoles(comp('late-30'), c).length).toBe(0);
    // 10:30: 3 - 60/14 = -1.29 → clamp 0
    expect(computeRevealedHoles(comp('late-60'), c).length).toBe(0);
  });

  test('playerThru=0: only earlier groups have visible holes, everyone behind at 0', () => {
    const c = build(0);
    // 07:00: 0 + 150/14 = 10.71 → 10
    expect(computeRevealedHoles(comp('early-150'), c).length).toBe(10);
    // 08:00: 0 + 90/14 = 6.43 → 6
    expect(computeRevealedHoles(comp('early-90'), c).length).toBe(6);
    // 09:00: 0 + 30/14 = 2.14 → 2
    expect(computeRevealedHoles(comp('early-30'), c).length).toBe(2);
    expect(computeRevealedHoles(comp('partner'), c).length).toBe(0);
    expect(computeRevealedHoles(comp('late-10'), c).length).toBe(0);
    expect(computeRevealedHoles(comp('late-30'), c).length).toBe(0);
    expect(computeRevealedHoles(comp('late-60'), c).length).toBe(0);
  });

  test('playerThru=5: 10min-behind group reveals 4', () => {
    const c = build(5);
    // 5 - 10/14 = 4.29 → 4
    expect(computeRevealedHoles(comp('late-10'), c).length).toBe(4);
  });

  test('late groups with stored hole scores and thru=0 return an empty slice, NOT null — row stays in leaderboard', () => {
    const c = build(0);
    const revealed = computeRevealedHoles(comp('late-30'), c);
    expect(revealed).toEqual([]);
    // The point: the consumer can still pull the tee time from the context
    // and render "TEE HH:MM" — the row is present with thru=0.
  });
});

describe('computeRevealedHoles — edge cases', () => {
  test('human: always reveals their own stored holes, regardless of player anchor', () => {
    const c = ctx({ playerThru: 0 });
    const human = comp('player', [4, 5, 4], true);
    expect(computeRevealedHoles(human, c)).toEqual([4, 5, 4]);
  });

  test('round not started → empty', () => {
    const c = ctx({ currentRoundStartedAt: null });
    expect(
      computeRevealedHoles(comp('x'), c),
    ).toEqual([]);
  });

  test('playerRoundComplete → snap to full 18', () => {
    const c = ctx({
      playerRoundComplete: true,
      teeTimeByCompetitorId: new Map([['x', '10:30']]),
    });
    expect(computeRevealedHoles(comp('x'), c).length).toBe(18);
  });

  test('competitor without a tee time → empty (defensive)', () => {
    const c = ctx({
      teeTimeByCompetitorId: new Map(),
      playerTeeTimeSlot: '09:30',
      playerThru: 3,
    });
    expect(computeRevealedHoles(comp('orphan'), c)).toEqual([]);
  });

  test('no player anchor + wall-clock fallback is still reachable', () => {
    const startedAt = new Date(2026, 3, 14, 7, 0, 0);
    const wallClock = new Date(startedAt.getTime() + 3 * 14 * 60_000); // 3 holes later
    const c = ctx({
      currentRoundStartedAt: startedAt,
      wallClock,
      playerThru: null,
      playerTeeTimeSlot: null,
      teeTimeByCompetitorId: new Map([['x', '07:00']]),
    });
    expect(computeRevealedHoles(comp('x'), c).length).toBe(3);
  });
});
