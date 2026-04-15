import { describe, expect, test } from 'bun:test';

import { defaultHolePars } from './hole-pars';

describe('defaultHolePars', () => {
  for (const par of [70, 71, 72, 73]) {
    test(`par ${par} — length 18 and sums to ${par}`, () => {
      const holes = defaultHolePars(par);
      expect(holes.length).toBe(18);
      expect(holes.reduce((a, b) => a + b, 0)).toBe(par);
      for (const h of holes) {
        expect(h).toBeGreaterThanOrEqual(3);
        expect(h).toBeLessThanOrEqual(5);
      }
    });
  }

  test('deterministic per par', () => {
    expect(defaultHolePars(72)).toEqual(defaultHolePars(72));
    expect(defaultHolePars(70)).toEqual(defaultHolePars(70));
  });
});
