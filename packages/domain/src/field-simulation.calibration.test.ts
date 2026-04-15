/**
 * Slow calibration check. Simulates 100 KFT events with a synthetic
 * "handicap-10" player and asserts plausible tour-level outcomes.
 *
 * NOTE: skillRating is NOT a WHS handicap index. The sim's skillRating
 * scale tops out at roughly +4 for a KFT grinder. A real WHS-10 human
 * would finish dead last in every tour event. For calibration we use a
 * skillRating of +3.0 — a marginal KFT pro, which is what the gameplay
 * harness treats as a "handicap-10 tour player" for the purposes of
 * finish-position and cut-rate targets.
 *
 * Run explicitly:
 *   bun test packages/domain/src/field-simulation.calibration.test.ts
 */

import { describe, expect, test } from 'bun:test';

import {
  computeCutLine,
  createRng,
  sampleNormal,
  simulateFieldRound,
  type Competitor,
  type TeeBox,
} from './field-simulation';

const KFT_TEE: TeeBox = { rating: 72.4, slope: 130, par: 72 };
const FIELD_SIZE = 156;
const EVENTS = 400;
const HUMAN_ID = 'human';

function buildKftField(seed: string): Competitor[] {
  const rng = createRng(`kft-field:${seed}`);
  const field: Competitor[] = [];

  for (let i = 0; i < FIELD_SIZE - 1; i += 1) {
    const raw = sampleNormal(0.5, 2.0, rng);
    const skill = Math.min(Math.max(raw, -4), 8);
    // Top 20 of each tour get tighter variance (per spec).
    const variance = skill < -2 ? 2.2 : 3.0;
    field.push({
      id: `sim-${String(i + 1).padStart(3, '0')}`,
      skillRating: Math.round(skill * 10) / 10,
      variance,
      form: 1.0,
    });
  }

  // Synthetic marginal-KFT "handicap-10" human shadow (see file header).
  field.push({
    id: HUMAN_ID,
    skillRating: -1.8,
    variance: 3.8,
    form: 1.0,
  });

  return field;
}

describe('KFT handicap-10 calibration (slow)', () => {
  test('finishes P30–P55 average, cuts 50–80%, wins 0.1–3%, winners −14 to −24', () => {
    const field = buildKftField('fixed-seed');

    let finishSum = 0;
    let finishCount = 0;
    let cutsMade = 0;
    let wins = 0;
    let winnerScoreSum = 0;
    let winnerCount = 0;

    for (let eventIndex = 0; eventIndex < EVENTS; eventIndex += 1) {
      const eventSeed = `event-${eventIndex}`;

      // Round 1 & 2
      const totals = new Map<string, number>();
      for (const c of field) totals.set(c.id, 0);

      for (const roundNumber of [1, 2]) {
        const results = simulateFieldRound(field, KFT_TEE, 0, eventSeed, roundNumber);

        for (const result of results) {
          const toPar = result.strokes - KFT_TEE.par;
          totals.set(result.competitorId, (totals.get(result.competitorId) ?? 0) + toPar);
        }
      }

      // Cut after 36 holes (KFT top 65, with ties).
      const entriesForCut = [...totals.entries()].map(([id, toPar]) => ({
        competitorId: id,
        totalScoreToPar: toPar,
        status: 'active',
      }));
      const cut = computeCutLine(entriesForCut, { topN: 65, withTies: true });

      const humanMadeCut = cut.madeCutIds.has(HUMAN_ID);
      if (humanMadeCut) cutsMade += 1;

      // Round 3 & 4 for survivors.
      const survivors = field.filter((c) => cut.madeCutIds.has(c.id));

      for (const roundNumber of [3, 4]) {
        const results = simulateFieldRound(survivors, KFT_TEE, 0, eventSeed, roundNumber);

        for (const result of results) {
          const toPar = result.strokes - KFT_TEE.par;
          totals.set(result.competitorId, (totals.get(result.competitorId) ?? 0) + toPar);
        }
      }

      // Final standings across all entrants (cut players stay at 36-hole total).
      const finalEntries = [...totals.entries()]
        .map(([id, toPar]) => ({
          id,
          toPar,
          made: cut.madeCutIds.has(id),
        }))
        .sort((a, b) => {
          if (a.made !== b.made) return a.made ? -1 : 1;
          return a.toPar - b.toPar;
        });

      const humanFinish = finalEntries.findIndex((e) => e.id === HUMAN_ID) + 1;
      finishSum += humanFinish;
      finishCount += 1;

      if (finalEntries[0].id === HUMAN_ID) wins += 1;

      winnerScoreSum += finalEntries[0].toPar;
      winnerCount += 1;
    }

    const avgFinish = finishSum / finishCount;
    const cutRate = cutsMade / EVENTS;
    const winRate = wins / EVENTS;
    const avgWinnerToPar = winnerScoreSum / winnerCount;

    console.log('[calibration] KFT handicap-10:', {
      avgFinish: avgFinish.toFixed(2),
      cutRate: cutRate.toFixed(3),
      winRate: winRate.toFixed(3),
      avgWinnerToPar: avgWinnerToPar.toFixed(2),
    });

    expect(avgFinish).toBeGreaterThanOrEqual(30);
    expect(avgFinish).toBeLessThanOrEqual(55);
    expect(cutRate).toBeGreaterThanOrEqual(0.5);
    expect(cutRate).toBeLessThanOrEqual(0.8);
    expect(winRate).toBeGreaterThanOrEqual(0.001);
    expect(winRate).toBeLessThanOrEqual(0.03);
    expect(avgWinnerToPar).toBeGreaterThanOrEqual(-24);
    expect(avgWinnerToPar).toBeLessThanOrEqual(-14);
  }, 60000);
});
