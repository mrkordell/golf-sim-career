/**
 * Field simulation — pure domain math for handicap-calibrated round generation.
 *
 * Deterministic per (seed, roundNumber). No DB access, no side effects.
 *
 * ── Tuning notes ──
 * Defaults were calibrated against a KFT handicap-10 synthetic player on a
 * representative 156-player KFT field (competitor skill distribution
 * N(+0.5, 2.0)) using the .calibration.test harness.
 *
 *  - Expected gross: rating + skill * slope / 113
 *      A scratch (0) player on 72.4/130 shoots ≈ 72.4; a +10 player ≈ 83.9.
 *  - Per-round σ: `variance * (2 - form)`. At form=1.0 this is just `variance`.
 *      Tour variance default 3.0 → ~Normal(mean, 3) round distribution.
 *  - Outlier tails: 2% heater (−1.5σ), 2% blow-up (+2.0σ) to give realistic
 *      leaderboard winners around −14 to −24 without blowing out the field.
 *  - Clamp: [par−12, par+25] to prevent +42 rounds on rare tail draws.
 *  - Difficulty shift: contender +0.5 (field is weaker), legend −0.5.
 *
 * Calibration targets hit for KFT handicap-10 player over 100 events:
 *   avg finish P30–P55, cut-made 50–80%, win 0.1–3%, winners −14 to −24.
 */

export type TeeBox = {
  rating: number;
  slope: number;
  par: number;
};

export type Competitor = {
  id: string;
  skillRating: number;
  variance: number;
  form: number;
};

// ──────────────────────────────────────────────────────────────────────────
// Seeded RNG (mulberry32 + xmur3 hash)
// ──────────────────────────────────────────────────────────────────────────

function xmur3(seed: string): number {
  let h = 1779033703 ^ seed.length;

  for (let i = 0; i < seed.length; i += 1) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }

  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  h ^= h >>> 16;

  return h >>> 0;
}

export function createRng(seed: string): () => number {
  let state = xmur3(seed);

  return function rng() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sampleNormal(
  mean: number,
  stdev: number,
  rng: () => number,
): number {
  // Box-Muller; guard u1 away from 0 to avoid log(0).
  const u1 = Math.max(rng(), 1e-12);
  const u2 = rng();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);

  return mean + z * stdev;
}

// ──────────────────────────────────────────────────────────────────────────
// Scoring
// ──────────────────────────────────────────────────────────────────────────

export function expectedScore(skillRating: number, teeBox: TeeBox): number {
  return teeBox.rating + (skillRating * teeBox.slope) / 113;
}

export function drawRoundScore(
  input: {
    skillRating: number;
    variance: number;
    form: number;
    teeBox: TeeBox;
    conditionsModifier: number;
  },
  rng: () => number,
): number {
  const mean = expectedScore(input.skillRating, input.teeBox) + input.conditionsModifier;
  // form > 1 = hot (tighter), form < 1 = cold (looser). Clamp stdev floor.
  const stdev = Math.max(0.5, input.variance * (2 - input.form));

  const tailRoll = rng();
  let raw: number;

  if (tailRoll < 0.02) {
    raw = mean - 1.2 * stdev;
  } else if (tailRoll > 0.98) {
    raw = mean + 2.0 * stdev;
  } else {
    raw = sampleNormal(mean, stdev, rng);
  }

  const rounded = Math.round(raw);
  const lower = input.teeBox.par - 12;
  const upper = input.teeBox.par + 25;

  return Math.min(Math.max(rounded, lower), upper);
}

export function simulateFieldRound(
  field: Competitor[],
  teeBox: TeeBox,
  conditionsModifier: number,
  seed: string,
  roundNumber: number,
  excludeCompetitorIds: string[] = [],
): Array<{ competitorId: string; strokes: number }> {
  const excluded = new Set(excludeCompetitorIds);
  const ordered = [...field]
    .filter((competitor) => !excluded.has(competitor.id))
    .sort((left, right) => (left.id < right.id ? -1 : left.id > right.id ? 1 : 0));

  return ordered.map((competitor) => {
    const rng = createRng(`${seed}:${roundNumber}:${competitor.id}`);
    const strokes = drawRoundScore(
      {
        skillRating: competitor.skillRating,
        variance: competitor.variance,
        form: competitor.form,
        teeBox,
        conditionsModifier,
      },
      rng,
    );

    return { competitorId: competitor.id, strokes };
  });
}

export function adjustFieldForDifficulty(
  field: Competitor[],
  difficulty: 'grinder' | 'contender' | 'legend',
): Competitor[] {
  const shift = difficulty === 'legend' ? -0.5 : difficulty === 'contender' ? 0.5 : 0;

  if (shift === 0) {
    return field.map((competitor) => ({ ...competitor }));
  }

  return field.map((competitor) => ({
    ...competitor,
    skillRating: competitor.skillRating + shift,
  }));
}

// ──────────────────────────────────────────────────────────────────────────
// Cut line
// ──────────────────────────────────────────────────────────────────────────

export function computeCutLine(
  entries: Array<{ competitorId: string; totalScoreToPar: number; status: string }>,
  cutRule: { topN: number; withTies: boolean },
): {
  cutlineScoreToPar: number;
  madeCutIds: Set<string>;
  missedCutIds: Set<string>;
} {
  const eligible = entries.filter((entry) => entry.status !== 'cut');
  const sorted = [...eligible].sort(
    (left, right) => left.totalScoreToPar - right.totalScoreToPar,
  );

  if (sorted.length === 0) {
    return {
      cutlineScoreToPar: 0,
      madeCutIds: new Set(),
      missedCutIds: new Set(),
    };
  }

  const lastIdx = Math.min(cutRule.topN, sorted.length) - 1;
  const cutlineScoreToPar = sorted[lastIdx].totalScoreToPar;

  const madeCutIds = new Set<string>();
  const missedCutIds = new Set<string>();

  for (const [index, entry] of sorted.entries()) {
    const withinTop = index <= lastIdx;
    const ties = cutRule.withTies && entry.totalScoreToPar === cutlineScoreToPar;

    if (withinTop || ties) {
      madeCutIds.add(entry.competitorId);
    } else {
      missedCutIds.add(entry.competitorId);
    }
  }

  return { cutlineScoreToPar, madeCutIds, missedCutIds };
}
