import { describe, expect, test } from 'bun:test';

import {
  adjustFieldForDifficulty,
  computeCutLine,
  createRng,
  drawRoundScore,
  expectedScore,
  sampleNormal,
  simulateFieldRound,
  type Competitor,
  type TeeBox,
} from './field-simulation';

const KFT_TEE: TeeBox = { rating: 72.4, slope: 130, par: 72 };
const SCRATCH_TEE: TeeBox = { rating: 72.4, slope: 113, par: 72 };

function makeField(count: number): Competitor[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `sim-${String(index + 1).padStart(3, '0')}`,
    skillRating: ((index * 37) % 80) / 10 - 3, // deterministic spread
    variance: 3.0,
    form: 1.0,
  }));
}

describe('createRng', () => {
  test('deterministic for the same seed', () => {
    const a = createRng('hello');
    const b = createRng('hello');
    const seqA = [a(), a(), a(), a()];
    const seqB = [b(), b(), b(), b()];

    expect(seqA).toEqual(seqB);
  });

  test('different seeds differ', () => {
    const a = createRng('hello');
    const b = createRng('world');

    expect(a()).not.toBe(b());
  });

  test('outputs are in [0, 1)', () => {
    const rng = createRng('range');

    for (let i = 0; i < 1000; i += 1) {
      const value = rng();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});

describe('sampleNormal', () => {
  test('empirical mean and stdev converge', () => {
    const rng = createRng('normal');
    const samples: number[] = [];

    for (let i = 0; i < 10000; i += 1) {
      samples.push(sampleNormal(10, 2, rng));
    }

    const mean = samples.reduce((sum, v) => sum + v, 0) / samples.length;
    const variance =
      samples.reduce((sum, v) => sum + (v - mean) ** 2, 0) / samples.length;

    expect(mean).toBeGreaterThan(9.8);
    expect(mean).toBeLessThan(10.2);
    expect(Math.sqrt(variance)).toBeGreaterThan(1.85);
    expect(Math.sqrt(variance)).toBeLessThan(2.15);
  });
});

describe('expectedScore', () => {
  test('scratch on 72.4/113 ≈ 72.4', () => {
    expect(expectedScore(0, SCRATCH_TEE)).toBeCloseTo(72.4, 2);
  });

  test('better-than-scratch shoots below rating', () => {
    expect(expectedScore(-5, KFT_TEE)).toBeLessThan(72.4);
  });

  test('higher-handicap shoots above rating', () => {
    expect(expectedScore(5, KFT_TEE)).toBeGreaterThan(72.4);
  });
});

describe('drawRoundScore', () => {
  test('stays within clamp bounds across 10k draws', () => {
    const rng = createRng('clamp');
    const teeBox = KFT_TEE;
    const lower = teeBox.par - 12;
    const upper = teeBox.par + 25;

    for (let i = 0; i < 10000; i += 1) {
      const strokes = drawRoundScore(
        { skillRating: 0, variance: 3.0, form: 1.0, teeBox, conditionsModifier: 0 },
        rng,
      );
      expect(strokes).toBeGreaterThanOrEqual(lower);
      expect(strokes).toBeLessThanOrEqual(upper);
    }
  });

  test('integer', () => {
    const rng = createRng('int');
    const strokes = drawRoundScore(
      { skillRating: 0, variance: 3.0, form: 1.0, teeBox: KFT_TEE, conditionsModifier: 0 },
      rng,
    );

    expect(Number.isInteger(strokes)).toBe(true);
  });
});

describe('simulateFieldRound', () => {
  test('deterministic for the same seed and round', () => {
    const field = makeField(20);
    const a = simulateFieldRound(field, KFT_TEE, 0, 'evt-1', 1);
    const b = simulateFieldRound(field, KFT_TEE, 0, 'evt-1', 1);

    expect(a).toEqual(b);
  });

  test('different round numbers produce different scores', () => {
    const field = makeField(20);
    const r1 = simulateFieldRound(field, KFT_TEE, 0, 'evt-1', 1);
    const r2 = simulateFieldRound(field, KFT_TEE, 0, 'evt-1', 2);

    expect(r1.map((r) => r.strokes)).not.toEqual(r2.map((r) => r.strokes));
  });

  test('excludes provided competitor ids', () => {
    const field = makeField(20);
    const excluded = [field[0].id, field[5].id];
    const result = simulateFieldRound(field, KFT_TEE, 0, 'evt-1', 1, excluded);
    const ids = new Set(result.map((r) => r.competitorId));

    expect(ids.has(field[0].id)).toBe(false);
    expect(ids.has(field[5].id)).toBe(false);
    expect(result.length).toBe(18);
  });
});

describe('adjustFieldForDifficulty', () => {
  test('grinder: no shift', () => {
    const field = makeField(5);
    const result = adjustFieldForDifficulty(field, 'grinder');

    for (const [i, c] of result.entries()) {
      expect(c.skillRating).toBe(field[i].skillRating);
    }
  });

  test('contender: +0.5 (weaker field)', () => {
    const field = makeField(5);
    const result = adjustFieldForDifficulty(field, 'contender');

    for (const [i, c] of result.entries()) {
      expect(c.skillRating).toBeCloseTo(field[i].skillRating + 0.5, 6);
    }
  });

  test('legend: -0.5 (stronger field)', () => {
    const field = makeField(5);
    const result = adjustFieldForDifficulty(field, 'legend');

    for (const [i, c] of result.entries()) {
      expect(c.skillRating).toBeCloseTo(field[i].skillRating - 0.5, 6);
    }
  });

  test('does not mutate input', () => {
    const field = makeField(5);
    const originalSkills = field.map((c) => c.skillRating);
    adjustFieldForDifficulty(field, 'legend');

    for (const [i, c] of field.entries()) {
      expect(c.skillRating).toBe(originalSkills[i]);
    }
  });
});

describe('computeCutLine', () => {
  test('top N without ties — strict cut', () => {
    const entries = Array.from({ length: 100 }, (_, i) => ({
      competitorId: `c-${i}`,
      totalScoreToPar: i, // 0..99
      status: 'active',
    }));

    const result = computeCutLine(entries, { topN: 70, withTies: false });

    expect(result.madeCutIds.size).toBe(70);
    expect(result.missedCutIds.size).toBe(30);
    expect(result.cutlineScoreToPar).toBe(69);
  });

  test('top 65 with ties: extras at cutline make it', () => {
    const entries: Array<{ competitorId: string; totalScoreToPar: number; status: string }> = [];

    for (let i = 0; i < 60; i += 1) {
      entries.push({ competitorId: `c-${i}`, totalScoreToPar: i, status: 'active' });
    }
    // Five players tied at score 60 (positions 61-65), plus three more tied at 60 too.
    for (let i = 0; i < 8; i += 1) {
      entries.push({ competitorId: `tied-${i}`, totalScoreToPar: 60, status: 'active' });
    }
    // Fillers worse than cut
    for (let i = 0; i < 20; i += 1) {
      entries.push({ competitorId: `f-${i}`, totalScoreToPar: 100 + i, status: 'active' });
    }

    const result = computeCutLine(entries, { topN: 65, withTies: true });

    expect(result.cutlineScoreToPar).toBe(60);
    // 60 strict entries (0-59) + 8 tied at 60 = 68 make cut.
    expect(result.madeCutIds.size).toBe(68);
    expect(result.missedCutIds.size).toBe(20);
  });
});
