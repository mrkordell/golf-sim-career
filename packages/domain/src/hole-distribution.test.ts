import { describe, expect, test } from 'bun:test';

import { defaultHolePars } from './hole-pars';
import { distributeRoundToHoles } from './hole-distribution';

describe('distributeRoundToHoles', () => {
  const holePars = defaultHolePars(72);

  test('sums exactly, bounds respected for 68..85 over 1000 trials', () => {
    for (let total = 68; total <= 85; total += 1) {
      for (let i = 0; i < 55; i += 1) {
        const seed = `t-${total}-${i}`;
        const scores = distributeRoundToHoles({
          totalStrokes: total,
          holePars,
          seed,
          skillRating: 0,
        });
        expect(scores.length).toBe(18);
        expect(scores.reduce((a, b) => a + b, 0)).toBe(total);
        for (let h = 0; h < 18; h += 1) {
          expect(scores[h]).toBeGreaterThanOrEqual(Math.max(1, holePars[h] - 3));
          expect(scores[h]).toBeLessThanOrEqual(holePars[h] + 4);
        }
      }
    }
  });

  test('same seed → same array', () => {
    const a = distributeRoundToHoles({
      totalStrokes: 74,
      holePars,
      seed: 'alpha',
      skillRating: 0,
    });
    const b = distributeRoundToHoles({
      totalStrokes: 74,
      holePars,
      seed: 'alpha',
      skillRating: 0,
    });
    expect(a).toEqual(b);
  });

  test('world-class skill produces fewer 7+ holes than hack skill', () => {
    let elitePlus7 = 0;
    let hackPlus7 = 0;
    for (let i = 0; i < 300; i += 1) {
      const eliteScores = distributeRoundToHoles({
        totalStrokes: 75,
        holePars,
        seed: `s-${i}`,
        skillRating: -6,
      });
      const hackScores = distributeRoundToHoles({
        totalStrokes: 75,
        holePars,
        seed: `s-${i}`,
        skillRating: 6,
      });
      elitePlus7 += eliteScores.filter((s) => s >= 7).length;
      hackPlus7 += hackScores.filter((s) => s >= 7).length;
    }
    expect(elitePlus7).toBeLessThanOrEqual(hackPlus7);
  });
});
