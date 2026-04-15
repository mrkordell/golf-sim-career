/**
 * Round setup — per-round conditions + tee-time pairings for an event.
 *
 * Pure functions. Deterministic per (simulationSeed, roundNumber). No DB,
 * no side effects. RNG is shared with field-simulation (single source of
 * randomness truth).
 */

import { createRng } from './field-simulation';

export type PinPositionCode = 'easy' | 'medium' | 'hard' | 'sunday';
export type GreenSpeed = 'slow' | 'medium' | 'fast' | 'very_fast';
export type Firmness = 'soft' | 'medium' | 'firm';
export type WindDirection =
  | 'N'
  | 'NE'
  | 'E'
  | 'SE'
  | 'S'
  | 'SW'
  | 'W'
  | 'NW';

export interface RoundSetup {
  roundNumber: number;
  pinPositionLabel: string;
  pinPositionCode: PinPositionCode;
  windSpeedMin: number;
  windSpeedMax: number;
  windDirection: WindDirection;
  greenSpeed: GreenSpeed;
  greenSpeedStimp: number;
  firmness: Firmness;
}

export interface RoundGroup {
  groupNumber: number;
  teeTimeSlot: string;
  competitorIds: string[];
}

export interface PairingResult {
  teeTimeSlot: string;
  groupNumber: number;
  playingPartnerIds: string[];
  allGroups: RoundGroup[];
}

// ──────────────────────────────────────────────────────────────────────────
// Constants
// ──────────────────────────────────────────────────────────────────────────

const PIN_PROGRESSION: Array<{ code: PinPositionCode; dayLabel: string }> = [
  { code: 'easy', dayLabel: 'Thursday' },
  { code: 'medium', dayLabel: 'Friday' },
  { code: 'hard', dayLabel: 'Saturday' },
  { code: 'sunday', dayLabel: 'Sunday' },
];

const WIND_DIRECTIONS: WindDirection[] = [
  'N',
  'NE',
  'E',
  'SE',
  'S',
  'SW',
  'W',
  'NW',
];

const GREEN_SPEED_BY_STIMP: Array<{
  stimp: number;
  code: GreenSpeed;
}> = [
  { stimp: 8, code: 'slow' },
  { stimp: 9, code: 'slow' },
  { stimp: 10, code: 'medium' },
  { stimp: 11, code: 'medium' },
  { stimp: 12, code: 'fast' },
  { stimp: 13, code: 'fast' },
  { stimp: 14, code: 'very_fast' },
];

const FIRMNESS_TABLE: Array<{ code: Firmness; weight: number }> = [
  { code: 'soft', weight: 2 },
  { code: 'medium', weight: 4 },
  { code: 'firm', weight: 2 },
];

const FIRST_TEE_TIME_MINUTES = 7 * 60; // 07:00 local
const TEE_INTERVAL_MINUTES = 10;

// ──────────────────────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────────────────────

function pickWeighted<T extends { weight: number }>(
  table: T[],
  rng: () => number,
): T {
  const total = table.reduce((sum, entry) => sum + entry.weight, 0);
  let roll = rng() * total;

  for (const entry of table) {
    roll -= entry.weight;
    if (roll <= 0) return entry;
  }

  return table[0];
}

function pickIndex(rng: () => number, length: number): number {
  return Math.min(length - 1, Math.floor(rng() * length));
}

function formatTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function deterministicShuffle<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];

  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy;
}

// ──────────────────────────────────────────────────────────────────────────
// Pin progression
// ──────────────────────────────────────────────────────────────────────────

export function pinForRound(roundNumber: number): {
  code: PinPositionCode;
  label: string;
} {
  const index = Math.min(
    PIN_PROGRESSION.length - 1,
    Math.max(0, roundNumber - 1),
  );
  const entry = PIN_PROGRESSION[index];
  const difficultyLabel =
    entry.code === 'sunday'
      ? 'Sunday'
      : entry.code.charAt(0).toUpperCase() + entry.code.slice(1);

  return {
    code: entry.code,
    label: `${entry.dayLabel} (${difficultyLabel})`,
  };
}

// ──────────────────────────────────────────────────────────────────────────
// Conditions
// ──────────────────────────────────────────────────────────────────────────

export function generateRoundConditions(
  seed: string,
  roundNumber: number,
): Omit<RoundSetup, 'roundNumber' | 'pinPositionCode' | 'pinPositionLabel'> {
  const rng = createRng(`round-setup:${seed}:${roundNumber}`);

  // Wind: base 4–18 mph, range 3–7 mph wide.
  const baseWind = 4 + Math.floor(rng() * 15);
  const spread = 3 + Math.floor(rng() * 5);
  const windSpeedMin = baseWind;
  const windSpeedMax = Math.min(30, baseWind + spread);
  const windDirection = WIND_DIRECTIONS[pickIndex(rng, WIND_DIRECTIONS.length)];

  const stimpEntry =
    GREEN_SPEED_BY_STIMP[pickIndex(rng, GREEN_SPEED_BY_STIMP.length)];
  const firmness = pickWeighted(FIRMNESS_TABLE, rng).code;

  return {
    windSpeedMin,
    windSpeedMax,
    windDirection,
    greenSpeed: stimpEntry.code,
    greenSpeedStimp: stimpEntry.stimp,
    firmness,
  };
}

export function generateRoundSetup(
  seed: string,
  roundNumber: number,
): RoundSetup {
  const pin = pinForRound(roundNumber);
  const conditions = generateRoundConditions(seed, roundNumber);

  return {
    roundNumber,
    pinPositionCode: pin.code,
    pinPositionLabel: pin.label,
    ...conditions,
  };
}

// ──────────────────────────────────────────────────────────────────────────
// Pairings
// ──────────────────────────────────────────────────────────────────────────

/**
 * Build groups of (mostly) 3 from an ordered list of competitors.
 * The last group may hold 2 if the field size mod 3 === 2, or spill
 * into a pair + single → we merge so no solo groups are produced.
 */
function buildGroups(ordered: string[]): string[][] {
  const groups: string[][] = [];

  for (let i = 0; i < ordered.length; i += 3) {
    groups.push(ordered.slice(i, i + 3));
  }

  // If the final group has a single competitor, fold them into the
  // penultimate group to avoid a 1-player tee time.
  if (groups.length >= 2 && groups[groups.length - 1].length === 1) {
    const solo = groups.pop();
    if (solo) groups[groups.length - 1].push(...solo);
  }

  return groups;
}

function assembleGroups(ordered: string[]): RoundGroup[] {
  return buildGroups(ordered).map((competitorIds, index) => ({
    groupNumber: index + 1,
    teeTimeSlot: formatTime(
      FIRST_TEE_TIME_MINUTES + index * TEE_INTERVAL_MINUTES,
    ),
    competitorIds,
  }));
}

export interface PairFieldInput {
  seed: string;
  roundNumber: number;
  playerCompetitorId: string;
  fieldCompetitorIds: string[];
  leaderboardOrder?: string[];
}

export function pairField(input: PairFieldInput): PairingResult {
  const { seed, roundNumber, playerCompetitorId, fieldCompetitorIds } = input;

  if (!fieldCompetitorIds.includes(playerCompetitorId)) {
    throw new Error('fieldCompetitorIds must include the playerCompetitorId');
  }

  let ordered: string[];

  if (roundNumber >= 3) {
    if (!input.leaderboardOrder || input.leaderboardOrder.length === 0) {
      throw new Error(
        'leaderboardOrder is required for weekend rounds (R3/R4).',
      );
    }

    // Leaders tee LAST → lowest leaderboard index = last group.
    // leaderboardOrder is 1st→Nth position; we reverse so last-place tees
    // first and leaders end up in the highest group numbers.
    const fieldSet = new Set(fieldCompetitorIds);
    const filtered = input.leaderboardOrder.filter((id) => fieldSet.has(id));
    ordered = [...filtered].reverse();
  } else {
    // R1/R2: deterministic random order.
    const rng = createRng(`pairings:${seed}:${roundNumber}`);
    ordered = deterministicShuffle([...fieldCompetitorIds].sort(), rng);
  }

  const allGroups = assembleGroups(ordered);
  const playerGroup = allGroups.find((group) =>
    group.competitorIds.includes(playerCompetitorId),
  );

  if (!playerGroup) {
    throw new Error('Player not placed into any group — invariant violated.');
  }

  return {
    teeTimeSlot: playerGroup.teeTimeSlot,
    groupNumber: playerGroup.groupNumber,
    playingPartnerIds: playerGroup.competitorIds.filter(
      (id) => id !== playerCompetitorId,
    ),
    allGroups,
  };
}

// ──────────────────────────────────────────────────────────────────────────
// GSPro clipboard text
// ──────────────────────────────────────────────────────────────────────────

export function formatGsproSetupText(input: {
  courseName: string;
  teeBox: { name: string; yardage: number; rating: number; slope: number };
  setup: RoundSetup;
}): string {
  const { courseName, teeBox, setup } = input;
  const lines = [
    `Course: ${courseName}`,
    `Tee Box: ${teeBox.name} (${teeBox.yardage} yd, ${teeBox.rating}/${teeBox.slope})`,
    `Round ${setup.roundNumber} — ${setup.pinPositionLabel}`,
    `Pin: ${setup.pinPositionCode}`,
    `Wind: ${setup.windSpeedMin}-${setup.windSpeedMax} mph ${setup.windDirection}`,
    `Green Speed: ${setup.greenSpeed} (stimp ${setup.greenSpeedStimp})`,
    `Firmness: ${setup.firmness}`,
  ];

  return lines.join('\n');
}
