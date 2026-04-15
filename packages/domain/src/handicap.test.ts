import { describe, expect, test } from 'bun:test';

import {
  computeHandicapIndex,
  computeScoreDifferential,
  deriveInitialScoringMean,
  deriveInitialScoringStdev,
  updateScoringStdev,
} from './handicap';

describe('computeScoreDifferential', () => {
  test('known WHS example: gross 85 on 72.4/130 → 11.0', () => {
    expect(computeScoreDifferential(85, 72.4, 130)).toBe(11.0);
  });

  test('par-rating round returns 0.0', () => {
    expect(computeScoreDifferential(72, 72.0, 113)).toBe(0.0);
  });

  test('throws on non-positive slope', () => {
    expect(() => computeScoreDifferential(80, 72.0, 0)).toThrow();
  });
});

describe('computeHandicapIndex', () => {
  test('20 rounds: lowest 8 × 0.96', () => {
    const differentials = [
      20.0, 18.0, 17.5, 16.0, 15.5, 15.0, 14.5, 14.0,
      13.5, 13.0, 12.5, 12.0, 11.5, 11.0, 10.5, 10.0,
      9.5, 9.0, 8.5, 8.0,
    ];
    // lowest 8: 8.0, 8.5, 9.0, 9.5, 10.0, 10.5, 11.0, 11.5 → avg 9.75 × 0.96 = 9.36 → 9.4
    expect(computeHandicapIndex(differentials)).toBe(9.4);
  });

  test('3 rounds: lowest-1 minus 2.0', () => {
    // lowest = 14.0, minus 2.0 = 12.0
    expect(computeHandicapIndex([18.0, 14.0, 20.0])).toBe(12.0);
  });

  test('5 rounds: lowest-1, no adjustment', () => {
    expect(computeHandicapIndex([20.0, 15.0, 17.0, 12.0, 18.0])).toBe(12.0);
  });

  test('6 rounds: lowest-2 minus 1.0', () => {
    // lowest 2: 10, 12 → avg 11 − 1 = 10.0
    expect(computeHandicapIndex([15, 18, 12, 16, 10, 19])).toBe(10.0);
  });

  test('throws when empty', () => {
    expect(() => computeHandicapIndex([])).toThrow();
  });
});

describe('deriveInitialScoringMean', () => {
  test('0 handicap on 72.4/113 ≈ 72.4', () => {
    expect(deriveInitialScoringMean(0, 72.4, 113)).toBeCloseTo(72.4, 2);
  });

  test('15 handicap on 72.4/113 ≈ 87.4', () => {
    expect(deriveInitialScoringMean(15, 72.4, 113)).toBeCloseTo(87.4, 2);
  });
});

describe('deriveInitialScoringStdev', () => {
  test('scratch player clamps to 2.0 floor', () => {
    expect(deriveInitialScoringStdev(0)).toBe(2.0);
  });

  test('15 handicap → 2 + 2.25 = 4.25', () => {
    expect(deriveInitialScoringStdev(15)).toBe(4.25);
  });

  test('very high handicap clamps to 8.0 ceiling', () => {
    expect(deriveInitialScoringStdev(54)).toBe(8.0);
  });
});

describe('updateScoringStdev', () => {
  test('EMA moves toward residual magnitude', () => {
    // prev σ = 3 (var 9), a run of big residuals should push σ up
    let sigma = 3.0;
    for (let i = 0; i < 20; i += 1) {
      sigma = updateScoringStdev(sigma, 80, 86, 0.3); // residual 6, sq 36
    }
    expect(sigma).toBeGreaterThan(4.5);
    expect(sigma).toBeLessThanOrEqual(8.0);
  });

  test('clamps at ceiling', () => {
    const sigma = updateScoringStdev(7.5, 80, 120, 0.5);
    expect(sigma).toBe(8.0);
  });

  test('rejects invalid alpha', () => {
    expect(() => updateScoringStdev(3, 80, 82, 0)).toThrow();
    expect(() => updateScoringStdev(3, 80, 82, 1)).toThrow();
  });
});
