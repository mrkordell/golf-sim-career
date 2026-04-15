/**
 * Distribute a total stroke count across 18 holes in a way that looks like
 * a real round — mostly pars, some birdies, some bogeys, occasional swings.
 *
 * Pure + deterministic per `seed`. No DB, no side effects.
 */

import { createRng } from './field-simulation';

export interface DistributeInput {
  totalStrokes: number;
  holePars: number[]; // length 18
  seed: string;
  skillRating: number; // lower = better; used to temper blow-ups.
}

const HOLE_MIN_FLOOR = 1; // no eagle-eagle-hole-in-one-but-1 floor below 1.
const HOLE_MAX_OFFSET = 4; // par+4 = quintuple bogey ceiling.

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function lowerBound(par: number) {
  return Math.max(1, par - 3);
}

function upperBound(par: number) {
  return par + HOLE_MAX_OFFSET;
}

function sum(values: number[]) {
  let total = 0;
  for (const value of values) total += value;
  return total;
}

// Pick a hole index weighted by `weights[i]`. Skips any weight <= 0.
function pickWeighted(weights: number[], rng: () => number): number {
  let total = 0;
  for (const weight of weights) total += Math.max(0, weight);
  if (total <= 0) return -1;
  let roll = rng() * total;
  for (let i = 0; i < weights.length; i += 1) {
    const weight = Math.max(0, weights[i]);
    if (weight === 0) continue;
    roll -= weight;
    if (roll <= 0) return i;
  }
  return weights.findIndex((weight) => weight > 0);
}

export function distributeRoundToHoles(input: DistributeInput): number[] {
  const { totalStrokes, holePars, seed, skillRating } = input;

  if (holePars.length !== 18) {
    throw new Error(`holePars must be length 18, received ${holePars.length}`);
  }

  const rng = createRng(`hole-dist:${seed}`);
  const scores = [...holePars];
  let delta = totalStrokes - sum(scores);

  if (delta === 0) {
    // Light jitter: 2 birdies and 2 bogeys so not every hole is par.
    applyJitter(scores, holePars, rng);
    reconcile(scores, holePars, totalStrokes, rng);
    return scores;
  }

  const blowUpProbability = clamp(0.18 + skillRating * 0.015, 0.05, 0.35);

  while (delta !== 0) {
    if (delta > 0) {
      // Bogey-ish move: weight par-3s higher (harder to save), par-5s
      // lower (reachable in two, lots of birdie looks).
      const weights = holePars.map((par, i) => {
        const headroom = upperBound(par) - scores[i];
        if (headroom <= 0) return 0;
        const base = par === 3 ? 1.4 : par === 5 ? 0.7 : 1.0;
        return base * headroom;
      });
      const hole = pickWeighted(weights, rng);
      if (hole < 0) break;
      const doubleRoll = rng();
      const addTwo =
        delta >= 2 &&
        doubleRoll < blowUpProbability &&
        scores[hole] + 2 <= upperBound(holePars[hole]);
      const add = addTwo ? 2 : 1;
      scores[hole] += add;
      delta -= add;
    } else {
      // Birdie-ish move: par-5s heavier, par-3s lighter.
      const weights = holePars.map((par, i) => {
        const headroom = scores[i] - lowerBound(par);
        if (headroom <= 0) return 0;
        const base = par === 5 ? 1.5 : par === 3 ? 0.8 : 1.0;
        return base * headroom;
      });
      const hole = pickWeighted(weights, rng);
      if (hole < 0) break;
      scores[hole] -= 1;
      delta += 1;
    }
  }

  // "Drama": for every handful of strokes, swap a birdie for a bogey or
  // vice versa to introduce variance without changing the total.
  sprinkleDrama(scores, holePars, rng);
  reconcile(scores, holePars, totalStrokes, rng);

  return scores;
}

function applyJitter(
  scores: number[],
  holePars: number[],
  rng: () => number,
) {
  for (let i = 0; i < 2; i += 1) {
    const birdieWeights = holePars.map((par, idx) =>
      par === 5 ? 1.5 : par === 4 ? 1.0 : 0.6,
    );
    // Exclude holes already modified to avoid clobbering.
    const birdieHole = pickWeighted(
      birdieWeights.map((w, idx) =>
        scores[idx] === holePars[idx] && scores[idx] > lowerBound(holePars[idx])
          ? w
          : 0,
      ),
      rng,
    );
    if (birdieHole < 0) break;
    scores[birdieHole] -= 1;

    const bogeyWeights = holePars.map((par) =>
      par === 3 ? 1.4 : par === 4 ? 1.0 : 0.7,
    );
    const bogeyHole = pickWeighted(
      bogeyWeights.map((w, idx) =>
        scores[idx] === holePars[idx] && scores[idx] < upperBound(holePars[idx])
          ? w
          : 0,
      ),
      rng,
    );
    if (bogeyHole < 0) {
      // Undo birdie to keep total stable if we can't offset.
      scores[birdieHole] += 1;
      break;
    }
    scores[bogeyHole] += 1;
  }
}

function sprinkleDrama(
  scores: number[],
  holePars: number[],
  rng: () => number,
) {
  // Pick up to 2 "swap pairs" — add +1 on a tough hole, -1 on a scoring hole.
  const swapCount = 1 + Math.floor(rng() * 2);
  for (let i = 0; i < swapCount; i += 1) {
    const plusWeights = holePars.map((par, idx) => {
      const headroom = upperBound(par) - scores[idx];
      if (headroom <= 0) return 0;
      return par === 3 ? 1.2 : 1.0;
    });
    const plusHole = pickWeighted(plusWeights, rng);
    if (plusHole < 0) continue;

    const minusWeights = holePars.map((par, idx) => {
      const headroom = scores[idx] - lowerBound(par);
      if (headroom <= 0) return 0;
      return par === 5 ? 1.4 : 1.0;
    });
    const minusHole = pickWeighted(minusWeights, rng);
    if (minusHole < 0 || minusHole === plusHole) continue;

    scores[plusHole] += 1;
    scores[minusHole] -= 1;
  }
}

function reconcile(
  scores: number[],
  holePars: number[],
  target: number,
  rng: () => number,
) {
  // Enforce bounds first.
  for (let i = 0; i < scores.length; i += 1) {
    const low = lowerBound(holePars[i]);
    const high = upperBound(holePars[i]);
    if (scores[i] < low) scores[i] = low;
    if (scores[i] > high) scores[i] = high;
  }

  // Adjust until exact.
  let guard = 0;
  while (sum(scores) !== target && guard < 1000) {
    const delta = target - sum(scores);
    if (delta > 0) {
      // need to add
      const weights = scores.map((score, i) =>
        upperBound(holePars[i]) - score > 0 ? 1 : 0,
      );
      const hole = pickWeighted(weights, rng);
      if (hole < 0) break;
      scores[hole] += 1;
    } else {
      const weights = scores.map((score, i) =>
        score - lowerBound(holePars[i]) > 0 ? 1 : 0,
      );
      const hole = pickWeighted(weights, rng);
      if (hole < 0) break;
      scores[hole] -= 1;
    }
    guard += 1;
  }
}
