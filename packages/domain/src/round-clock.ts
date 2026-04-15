/**
 * Round pace-of-play clock. Given a group's tee-off time and the wall clock,
 * derive how many holes they've completed.
 *
 * Pure: same inputs → same output. The simulation itself never reads wall
 * clock — this is only used to reveal progressively-simulated scores.
 */

export const HOLE_MINUTES = 14;
export const TEE_START_LOCAL = '07:00';

export function holeCompletionMinutes(holeIndex: number): number {
  if (holeIndex < 1 || holeIndex > 18) {
    throw new Error(`holeIndex must be 1..18, received ${holeIndex}`);
  }
  return holeIndex * HOLE_MINUTES;
}

function parseTeeTimeMinutes(slot: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(slot.trim());
  if (!match) {
    throw new Error(`Invalid tee time slot: ${slot}`);
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours * 60 + minutes;
}

/**
 * Minutes past the field's first tee (07:00 local) for a given tee-time slot.
 * `slotToMinutes('07:00')` → 0; `slotToMinutes('09:30')` → 150.
 */
export function slotToMinutes(slot: string): number {
  return parseTeeTimeMinutes(slot) - parseTeeTimeMinutes(TEE_START_LOCAL);
}

/**
 * Turn-based field thru-hole derivation. The player's posted hole count is
 * the clock; every other group's thru-hole is offset by the tee-slot delta
 * between that group and the player. Floored + clamped to 0..18.
 *
 * compThru = clamp(0..18, floor(playerThru + (playerSlotMin - compSlotMin) / HOLE_MINUTES))
 *
 * Positive slot delta → competitor teed earlier → ahead of the player.
 * Negative → teed later → behind.
 */
export function computeFieldThruFromPlayerThru(
  playerThru: number,
  playerTeeTimeSlot: string,
  competitorTeeTimeSlot: string,
): number {
  const playerSlotMin = slotToMinutes(playerTeeTimeSlot);
  const compSlotMin = slotToMinutes(competitorTeeTimeSlot);
  const teeDeltaMin = playerSlotMin - compSlotMin;
  const raw = playerThru + teeDeltaMin / HOLE_MINUTES;
  return Math.max(0, Math.min(18, Math.floor(raw)));
}

export interface ThruHoleAtTimeInput {
  groupTeeTimeSlot: string;
  startedAt: Date;
  wallClock: Date;
}

/**
 * Compute the `started_at` timestamp that, when paired with the current real
 * wall clock, positions the simulation so the *field's* first group has just
 * teed off at 07:00 local and `targetWallClock` represents the player's
 * requested moment (typically their own tee time).
 *
 * Semantic: `thruHoleAtTime({ groupTeeTimeSlot: '07:00', startedAt, wallClock: now })`
 * returns a number of holes equal to `(targetWallClock - firstTee)` worth of
 * elapsed time, expressed relative to `now`.
 *
 * Implementation:
 *   elapsedMs  = targetWallClock - firstTeeOnTargetDate
 *   startedAt  = now - elapsedMs
 *
 * If the target is before the first tee (shouldn't happen), elapsed clamps to 0.
 */
export function computeStartedAtForTargetWallClock(
  playerGroupTeeTimeSlot: string,
  now: Date,
  _targetWallClock: Date,
): Date {
  // Under the revised thruHoleAtTime semantics, `startedAt` is the wall
  // clock at which the 07:00 group teed off. We want the player's group to
  // tee off exactly at `now`. The player's group tees off at
  //   startedAt + (playerSlot - 07:00)
  // Solve for startedAt so that expression === now:
  //   startedAt = now - (playerSlot - 07:00)
  const playerMinutes = parseTeeTimeMinutes(playerGroupTeeTimeSlot);
  const firstTeeMinutes = parseTeeTimeMinutes(TEE_START_LOCAL);
  const offsetMs = (playerMinutes - firstTeeMinutes) * 60_000;
  return new Date(now.getTime() - offsetMs);
}

export function thruHoleAtTime(input: ThruHoleAtTimeInput): number {
  const { groupTeeTimeSlot, startedAt, wallClock } = input;

  // `startedAt` represents the wall-clock at which the field's *first* tee
  // (07:00 local) group teed off. Later groups tee off at
  // `startedAt + (slot - 07:00)`. This lets callers shift the simulated
  // wall clock forward (simulate-to-tee-time) by backing `startedAt` into
  // the past by the desired offset.
  const teeOffMinutes = parseTeeTimeMinutes(groupTeeTimeSlot);
  const firstTeeMinutes = parseTeeTimeMinutes(TEE_START_LOCAL);
  const offsetMs = (teeOffMinutes - firstTeeMinutes) * 60_000;
  const groupTeeOff = new Date(startedAt.getTime() + offsetMs);

  const elapsedMs = wallClock.getTime() - groupTeeOff.getTime();
  if (elapsedMs <= 0) return 0;

  const elapsedMinutes = elapsedMs / 60_000;
  const thru = Math.floor(elapsedMinutes / HOLE_MINUTES);
  return Math.min(Math.max(thru, 0), 18);
}
