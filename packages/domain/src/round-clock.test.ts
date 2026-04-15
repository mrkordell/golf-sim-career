import { describe, expect, test } from 'bun:test';

import {
  HOLE_MINUTES,
  computeFieldThruFromPlayerThru,
  computeStartedAtForTargetWallClock,
  slotToMinutes,
  thruHoleAtTime,
} from './round-clock';

describe('thruHoleAtTime', () => {
  // With updated semantics, `startedAt` IS the 07:00 group's tee-off
  // wall-clock. Group at slot S tees off at startedAt + (S - 07:00).
  const startedAt = new Date(2026, 3, 13, 7, 0, 0);
  const midnight = new Date(2026, 3, 13, 0, 0, 0).getTime();

  function atOffset(teeTime: string, minutesAfterTee: number): Date {
    const [hh, mm] = teeTime.split(':').map(Number);
    return new Date(midnight + (hh * 60 + mm + minutesAfterTee) * 60_000);
  }

  test('before tee-off → 0', () => {
    expect(
      thruHoleAtTime({
        groupTeeTimeSlot: '09:00',
        startedAt,
        wallClock: atOffset('09:00', -1),
      }),
    ).toBe(0);
  });

  test('exactly one hole after → 1', () => {
    expect(
      thruHoleAtTime({
        groupTeeTimeSlot: '09:00',
        startedAt,
        wallClock: atOffset('09:00', HOLE_MINUTES),
      }),
    ).toBe(1);
  });

  test('past 252 min → clamped at 18', () => {
    expect(
      thruHoleAtTime({
        groupTeeTimeSlot: '09:00',
        startedAt,
        wallClock: atOffset('09:00', 18 * HOLE_MINUTES + 120),
      }),
    ).toBe(18);
  });

  test('computeStartedAtForTargetWallClock: 07:00 target → now', () => {
    const now = new Date(2026, 3, 13, 12, 0, 0);
    const target = new Date(2026, 3, 13, 7, 0, 0);
    const result = computeStartedAtForTargetWallClock('07:00', now, target);
    expect(result.getTime()).toBe(now.getTime());
  });

  test('computeStartedAtForTargetWallClock: 10:55 target → now minus 3h55m', () => {
    const now = new Date(2026, 3, 13, 12, 0, 0);
    const target = new Date(2026, 3, 13, 10, 55, 0);
    const result = computeStartedAtForTargetWallClock('10:55', now, target);
    const elapsedMin = (now.getTime() - result.getTime()) / 60_000;
    expect(elapsedMin).toBe(3 * 60 + 55);
  });

  test('computeStartedAtForTargetWallClock: feeding into thruHoleAtTime → player group is about to tee off', () => {
    const now = new Date(2026, 3, 13, 12, 0, 0);
    const target = new Date(2026, 3, 13, 10, 55, 0);
    const startedAt = computeStartedAtForTargetWallClock('10:55', now, target);
    // 07:00 group tees off at startedAt (= 3h55m before now).
    // 235 / 14 = 16.7 → 16 holes in.
    const firstGroup = thruHoleAtTime({
      groupTeeTimeSlot: '07:00',
      startedAt,
      wallClock: now,
    });
    expect(firstGroup).toBe(Math.floor(235 / HOLE_MINUTES));
    // The player's 10:55 group is about to tee off → 0.
    const playerGroup = thruHoleAtTime({
      groupTeeTimeSlot: '10:55',
      startedAt,
      wallClock: now,
    });
    expect(playerGroup).toBe(0);
  });

  test('slotToMinutes', () => {
    expect(slotToMinutes('07:00')).toBe(0);
    expect(slotToMinutes('09:30')).toBe(150);
    expect(slotToMinutes('10:00')).toBe(180);
  });

  test('different tee-times yield different thru at same wall clock', () => {
    const wall = atOffset('07:00', 3 * HOLE_MINUTES);
    const early = thruHoleAtTime({
      groupTeeTimeSlot: '07:00',
      startedAt,
      wallClock: wall,
    });
    const late = thruHoleAtTime({
      groupTeeTimeSlot: '08:00',
      startedAt,
      wallClock: wall,
    });
    expect(early).toBeGreaterThan(late);
  });
});

describe('computeFieldThruFromPlayerThru', () => {
  test('player not teed off, comp teed 3h earlier → 180/14 = 12', () => {
    expect(computeFieldThruFromPlayerThru(0, '10:00', '07:00')).toBe(12);
  });

  test('player thru=5, comp teed 10min after player (late group) → floor 4', () => {
    // delta = -10 → 5 + (-10/14) = 4.28 → 4
    expect(computeFieldThruFromPlayerThru(5, '09:00', '09:10')).toBe(4);
  });

  test('player thru=5, comp teed 30min earlier → floor 7', () => {
    // delta = 30 → 5 + 30/14 = 7.14 → 7
    expect(computeFieldThruFromPlayerThru(5, '09:30', '09:00')).toBe(7);
  });

  test('clamps to 0 at the low end', () => {
    expect(computeFieldThruFromPlayerThru(0, '07:00', '10:00')).toBe(0);
  });

  test('clamps to 18 at the high end', () => {
    expect(computeFieldThruFromPlayerThru(18, '10:00', '07:00')).toBe(18);
  });

  test('exact hole boundary — 1 hole worth of delta = +1', () => {
    expect(
      computeFieldThruFromPlayerThru(3, `07:${HOLE_MINUTES.toString().padStart(2, '0')}`, '07:00'),
    ).toBe(4);
  });

  test('same slot → same thru as player', () => {
    expect(computeFieldThruFromPlayerThru(9, '08:30', '08:30')).toBe(9);
  });

  test('player thru=9, early group ~15, late group ~3', () => {
    // Player at 09:00. Early at 07:00 (120min earlier → +8.57 → 17). Picking smaller delta.
    // Spec says "Post hole 9: early groups ~15, late groups ~3"
    // Use player 10:00, early 07:00 → 9 + 180/14 = 21.85 → clamped 18 (too much)
    // Use player 08:30, early 07:00 → 9 + 90/14 = 15.43 → 15
    expect(computeFieldThruFromPlayerThru(9, '08:30', '07:00')).toBe(15);
    // Late group teed 84min after player → 9 - 6 = 3
    expect(computeFieldThruFromPlayerThru(9, '08:30', '09:54')).toBe(3);
  });
});
