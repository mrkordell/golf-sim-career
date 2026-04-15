import { createRng } from './field-simulation';

const CONDITIONS_TABLE: Array<{ label: string; modifier: number; weight: number }> = [
  { label: 'Calm', modifier: 0, weight: 4 },
  { label: 'Breezy', modifier: 0.8, weight: 3 },
  { label: 'Firm & Fast', modifier: 1.2, weight: 2 },
  { label: 'Windy', modifier: 1.8, weight: 1 },
  { label: 'Soft', modifier: -0.4, weight: 2 },
  { label: 'Rain', modifier: 0.6, weight: 1 },
];

export function generateConditions(seed: string): { modifier: number; label: string } {
  const rng = createRng(`conditions:${seed}`);
  const total = CONDITIONS_TABLE.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = rng() * total;

  for (const entry of CONDITIONS_TABLE) {
    roll -= entry.weight;

    if (roll <= 0) {
      return { label: entry.label, modifier: entry.modifier };
    }
  }

  const fallback = CONDITIONS_TABLE[0];

  return { label: fallback.label, modifier: fallback.modifier };
}
