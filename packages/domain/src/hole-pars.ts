/**
 * Hole par templates — deterministic, standard-looking interleaved layouts.
 *
 * Pure: same `par` in → same array out. Lengths always 18, every hole in
 * [3, 5]. Sum exactly equals `par`.
 */

interface Template {
  par3: number;
  par5: number;
  // par-4 count is implied: 18 - par3 - par5
}

const TEMPLATES: Record<number, Template> = {
  70: { par3: 4, par5: 2 }, // 12 p4 + 4 p3 + 2 p5 = 70
  71: { par3: 3, par5: 2 }, // 13 p4 + 3 p3 + 2 p5 = 71
  72: { par3: 4, par5: 4 }, // 10 p4 + 4 p3 + 4 p5 = 72
  73: { par3: 4, par5: 5 }, // 9 p4 + 4 p3 + 5 p5 = 73
};

// Fixed positions (1-indexed hole numbers) for par-3s and par-5s per par.
// Chosen to feel like a real course — front 9 mirrors back 9 roughly, no
// two par-3s in a row, par-5s spaced out.
const POSITIONS: Record<number, { par3: number[]; par5: number[] }> = {
  70: { par3: [3, 8, 12, 16], par5: [5, 14] },
  71: { par3: [3, 8, 16], par5: [5, 14] },
  72: { par3: [3, 8, 12, 16], par5: [4, 7, 13, 18] },
  73: { par3: [3, 8, 12, 16], par5: [4, 7, 13, 17, 18] },
};

export function defaultHolePars(par: number): number[] {
  const template = TEMPLATES[par];
  const positions = POSITIONS[par];

  if (!template || !positions) {
    // Fallback: approximate by spreading par-3s and par-5s evenly.
    return fallbackHolePars(par);
  }

  const scores = new Array<number>(18).fill(4);

  for (const holeNumber of positions.par3) {
    scores[holeNumber - 1] = 3;
  }

  for (const holeNumber of positions.par5) {
    scores[holeNumber - 1] = 5;
  }

  return scores;
}

function fallbackHolePars(par: number): number[] {
  // Balance around par-4 by adding/removing par-3s and par-5s until the
  // sum matches. Interleaves by alternating front/back nine.
  const scores = new Array<number>(18).fill(4);
  let delta = par - 72;
  const par3Slots = [3, 8, 12, 16, 5, 14, 7, 10];
  const par5Slots = [4, 7, 13, 18, 5, 14, 11, 15];

  if (delta < 0) {
    // Need to convert par-4s into par-3s (-1 each).
    for (let i = 0; i < par3Slots.length && delta < 0; i += 1) {
      if (scores[par3Slots[i] - 1] === 4) {
        scores[par3Slots[i] - 1] = 3;
        delta += 1;
      }
    }
  } else if (delta > 0) {
    for (let i = 0; i < par5Slots.length && delta > 0; i += 1) {
      if (scores[par5Slots[i] - 1] === 4) {
        scores[par5Slots[i] - 1] = 5;
        delta -= 1;
      }
    }
  }

  return scores;
}
