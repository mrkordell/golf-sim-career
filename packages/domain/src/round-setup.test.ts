import { describe, expect, test } from 'bun:test';

import {
  formatGsproSetupText,
  generateRoundConditions,
  generateRoundSetup,
  pairField,
  pinForRound,
} from './round-setup';

const SEED = 'event-seed-alpha';

function makeField(size: number): string[] {
  return Array.from({ length: size }, (_, i) =>
    `sim-${String(i + 1).padStart(3, '0')}`,
  );
}

describe('pinForRound', () => {
  test('maps round numbers to progression', () => {
    expect(pinForRound(1).code).toBe('easy');
    expect(pinForRound(2).code).toBe('medium');
    expect(pinForRound(3).code).toBe('hard');
    expect(pinForRound(4).code).toBe('sunday');
  });

  test('label includes day + difficulty', () => {
    expect(pinForRound(1).label).toBe('Thursday (Easy)');
    expect(pinForRound(4).label).toBe('Sunday (Sunday)');
  });
});

describe('generateRoundConditions', () => {
  test('deterministic for (seed, round)', () => {
    expect(generateRoundConditions(SEED, 1)).toEqual(
      generateRoundConditions(SEED, 1),
    );
  });

  test('differs across rounds', () => {
    const r1 = generateRoundConditions(SEED, 1);
    const r2 = generateRoundConditions(SEED, 2);
    // Not strictly required to differ — but at least one field should vary.
    expect(JSON.stringify(r1)).not.toBe(JSON.stringify(r2));
  });

  test('windSpeedMin <= windSpeedMax, bounds reasonable', () => {
    for (let r = 1; r <= 4; r += 1) {
      const c = generateRoundConditions(SEED, r);
      expect(c.windSpeedMin).toBeGreaterThanOrEqual(0);
      expect(c.windSpeedMax).toBeLessThanOrEqual(30);
      expect(c.windSpeedMin).toBeLessThanOrEqual(c.windSpeedMax);
    }
  });

  test('stimp stays 8..14', () => {
    for (const seed of ['a', 'b', 'c', 'd', 'e', 'seed-xyz']) {
      for (let r = 1; r <= 4; r += 1) {
        const c = generateRoundConditions(seed, r);
        expect(c.greenSpeedStimp).toBeGreaterThanOrEqual(8);
        expect(c.greenSpeedStimp).toBeLessThanOrEqual(14);
      }
    }
  });

  test('enums stay within bounds', () => {
    const validFirmness = new Set(['soft', 'medium', 'firm']);
    const validSpeed = new Set(['slow', 'medium', 'fast', 'very_fast']);
    const validDir = new Set(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']);

    for (let r = 1; r <= 4; r += 1) {
      const c = generateRoundConditions(SEED, r);
      expect(validFirmness.has(c.firmness)).toBe(true);
      expect(validSpeed.has(c.greenSpeed)).toBe(true);
      expect(validDir.has(c.windDirection)).toBe(true);
    }
  });
});

describe('generateRoundSetup', () => {
  test('combines pin + conditions deterministically', () => {
    const setup = generateRoundSetup(SEED, 2);
    expect(setup.roundNumber).toBe(2);
    expect(setup.pinPositionCode).toBe('medium');
    expect(generateRoundSetup(SEED, 2)).toEqual(setup);
  });
});

describe('pairField', () => {
  const player = 'sim-042';
  const field = makeField(144);

  test('144 competitors → 48 groups, 10-min spacing, last ≈ 14:50', () => {
    const result = pairField({
      seed: SEED,
      roundNumber: 1,
      playerCompetitorId: player,
      fieldCompetitorIds: field,
    });

    expect(result.allGroups.length).toBe(48);
    expect(result.allGroups[0].teeTimeSlot).toBe('07:00');
    expect(result.allGroups[1].teeTimeSlot).toBe('07:10');
    expect(result.allGroups[47].teeTimeSlot).toBe('14:50');
  });

  test('R1 deterministic across calls', () => {
    const a = pairField({
      seed: SEED,
      roundNumber: 1,
      playerCompetitorId: player,
      fieldCompetitorIds: field,
    });
    const b = pairField({
      seed: SEED,
      roundNumber: 1,
      playerCompetitorId: player,
      fieldCompetitorIds: field,
    });

    expect(a.allGroups).toEqual(b.allGroups);
  });

  test('R1 differs from R2 pairings', () => {
    const r1 = pairField({
      seed: SEED,
      roundNumber: 1,
      playerCompetitorId: player,
      fieldCompetitorIds: field,
    });
    const r2 = pairField({
      seed: SEED,
      roundNumber: 2,
      playerCompetitorId: player,
      fieldCompetitorIds: field,
    });

    expect(r1.allGroups).not.toEqual(r2.allGroups);
  });

  test('R3: leaders tee last (highest group numbers)', () => {
    const leaderboardOrder = field.slice();
    const leader = leaderboardOrder[0];
    const lastPlace = leaderboardOrder[leaderboardOrder.length - 1];

    const result = pairField({
      seed: SEED,
      roundNumber: 3,
      playerCompetitorId: player,
      fieldCompetitorIds: field,
      leaderboardOrder,
    });

    const leaderGroup = result.allGroups.find((g) =>
      g.competitorIds.includes(leader),
    );
    const lastGroup = result.allGroups.find((g) =>
      g.competitorIds.includes(lastPlace),
    );

    expect(leaderGroup?.groupNumber).toBeGreaterThan(lastGroup?.groupNumber ?? 0);
    expect(leaderGroup?.groupNumber).toBe(result.allGroups.length);
  });

  test('player placed in a group of 2 or 3 including themselves', () => {
    const result = pairField({
      seed: SEED,
      roundNumber: 1,
      playerCompetitorId: player,
      fieldCompetitorIds: field,
    });

    const groupSize = result.playingPartnerIds.length + 1;
    expect(groupSize === 2 || groupSize === 3).toBe(true);
    expect(result.playingPartnerIds).not.toContain(player);
  });

  test('throws when R3 missing leaderboard order', () => {
    expect(() =>
      pairField({
        seed: SEED,
        roundNumber: 3,
        playerCompetitorId: player,
        fieldCompetitorIds: field,
      }),
    ).toThrow();
  });

  test('throws when player not in field', () => {
    expect(() =>
      pairField({
        seed: SEED,
        roundNumber: 1,
        playerCompetitorId: 'not-in-field',
        fieldCompetitorIds: field,
      }),
    ).toThrow();
  });
});

describe('formatGsproSetupText', () => {
  test('stable snapshot', () => {
    const text = formatGsproSetupText({
      courseName: 'Test Country Club',
      teeBox: { name: 'Championship', yardage: 7200, rating: 74.2, slope: 140 },
      setup: {
        roundNumber: 1,
        pinPositionCode: 'easy',
        pinPositionLabel: 'Thursday (Easy)',
        windSpeedMin: 6,
        windSpeedMax: 11,
        windDirection: 'NW',
        greenSpeed: 'fast',
        greenSpeedStimp: 12,
        firmness: 'firm',
      },
    });

    expect(text).toBe(
      [
        'Course: Test Country Club',
        'Tee Box: Championship (7200 yd, 74.2/140)',
        'Round 1 — Thursday (Easy)',
        'Pin: easy',
        'Wind: 6-11 mph NW',
        'Green Speed: fast (stimp 12)',
        'Firmness: firm',
      ].join('\n'),
    );
  });
});
