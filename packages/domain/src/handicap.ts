/**
 * USGA / WHS handicap math.
 *
 * Pure functions — no DB, no side effects.
 *
 * `computeHandicapIndex` expects differentials in MOST-RECENT-FIRST order.
 * Only the first 20 entries are considered.
 */

const STDEV_MIN = 2.0;
const STDEV_MAX = 8.0;
const WHS_MULTIPLIER = 0.96;

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function computeScoreDifferential(
  gross: number,
  rating: number,
  slope: number,
): number {
  if (slope <= 0) {
    throw new Error('Slope must be positive.');
  }

  return round1(((gross - rating) * 113) / slope);
}

/**
 * WHS tiered table for fewer than 20 submitted differentials.
 *
 * Reference: World Handicap System Rule 5.2a.
 * Tuple: [minRounds, maxRounds, useLowestN, adjustment]
 * Adjustment is SUBTRACTED from the average of the lowest N.
 */
const TIERED_TABLE: Array<{ max: number; useLowest: number; adjustment: number }> = [
  { max: 3, useLowest: 1, adjustment: 2.0 },
  { max: 4, useLowest: 1, adjustment: 1.0 },
  { max: 5, useLowest: 1, adjustment: 0 },
  { max: 6, useLowest: 2, adjustment: 1.0 },
  { max: 8, useLowest: 2, adjustment: 0 },
  { max: 11, useLowest: 3, adjustment: 0 },
  { max: 14, useLowest: 4, adjustment: 0 },
  { max: 16, useLowest: 5, adjustment: 0 },
  { max: 18, useLowest: 6, adjustment: 0 },
  { max: 19, useLowest: 7, adjustment: 0 },
];

export function computeHandicapIndex(differentials: number[]): number {
  if (differentials.length === 0) {
    throw new Error('At least one differential is required.');
  }

  const window = differentials.slice(0, 20);
  const sorted = [...window].sort((a, b) => a - b);

  if (window.length >= 20) {
    const best8 = sorted.slice(0, 8);
    const average = best8.reduce((sum, value) => sum + value, 0) / best8.length;

    return round1(average * WHS_MULTIPLIER);
  }

  const tier =
    TIERED_TABLE.find((entry) => window.length <= entry.max) ??
    TIERED_TABLE[TIERED_TABLE.length - 1];
  const best = sorted.slice(0, tier.useLowest);
  const average = best.reduce((sum, value) => sum + value, 0) / best.length;

  return round1(average - tier.adjustment);
}

/**
 * Derive an initial rolling scoring mean μ from a self-reported handicap index
 * and a representative course rating/slope.
 *
 * Approximates the expected gross score a player of this index shoots on the
 * given course: gross ≈ rating + courseHandicap, where
 *   courseHandicap = handicapIndex × slope / 113
 */
export function deriveInitialScoringMean(
  handicapIndex: number,
  rating: number,
  slope: number,
): number {
  if (slope <= 0) {
    throw new Error('Slope must be positive.');
  }

  const courseHandicap = (handicapIndex * slope) / 113;

  return Math.round((rating + courseHandicap) * 100) / 100;
}

export function deriveInitialScoringStdev(handicapIndex: number): number {
  const raw = 2 + handicapIndex * 0.15;

  return Math.round(clamp(raw, STDEV_MIN, STDEV_MAX) * 100) / 100;
}

/**
 * EMA update of σ after a new round, using squared residual.
 *
 *   newVariance = (1 - alpha) × prevVariance + alpha × (actual - expected)²
 *   newStdev    = sqrt(newVariance), clamped to [2, 8]
 */
export function updateScoringStdev(
  previousStdev: number,
  expected: number,
  actual: number,
  alpha = 0.2,
): number {
  if (alpha <= 0 || alpha >= 1) {
    throw new Error('alpha must be in (0, 1).');
  }

  const prevVariance = previousStdev * previousStdev;
  const residualSquared = (actual - expected) ** 2;
  const nextVariance = (1 - alpha) * prevVariance + alpha * residualSquared;
  const nextStdev = Math.sqrt(nextVariance);

  return Math.round(clamp(nextStdev, STDEV_MIN, STDEV_MAX) * 100) / 100;
}
