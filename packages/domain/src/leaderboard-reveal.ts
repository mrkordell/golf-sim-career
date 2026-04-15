/**
 * Pure leaderboard reveal derivation.
 *
 * Given a competitor's fully-simulated hole scores and the turn-based field
 * clock (anchored by the player's posted hole count + tee-slot deltas), return
 * the slice of holes that should be visible on the leaderboard.
 *
 * Keeping this separate from repository.ts — and independent of the DB row
 * shape — so it can be exhaustively unit-tested against the mental model:
 *   - groups ahead of the player: reveal more holes than the player has posted
 *   - groups behind the player:  reveal fewer holes (often 0 until the player
 *                                has advanced far enough that the floor of the
 *                                delta-adjusted thru is >= 1)
 *   - player's own group:        reveal exactly what the player has posted
 *
 * Repository glue (buildLeaderboard/computeRevealedHoles) adapts DB rows into
 * these inputs.
 */
import {
  computeFieldThruFromPlayerThru,
  thruHoleAtTime,
} from './round-clock';

export interface RevealCompetitor {
  competitorId: string;
  isHuman: boolean;
  /** Fully-simulated hole scores for the current round; `null`/empty if not yet simulated. */
  storedHoleScores: number[] | null;
}

export interface RevealContext {
  /** Map of competitorId → tee time slot ("HH:MM") for the current round. */
  teeTimeByCompetitorId: Map<string, string>;
  /** `event_rounds.started_at` for the current round, or `null` if the round has not started. */
  currentRoundStartedAt: Date | null;
  wallClock: Date;
  /** Player's posted hole count for the current round (0..18). `null` if the player isn't in the field. */
  playerThru: number | null;
  playerTeeTimeSlot: string | null;
  /** True once the player has posted all 18 — snaps the rest of the field to final. */
  playerRoundComplete: boolean;
}

/**
 * Derive the revealed hole slice for a single competitor.
 *
 * Contract:
 *  - Human: reveal whatever the player has posted (identity slice).
 *  - Round not started: reveal nothing.
 *  - Player round complete: reveal the competitor's full 18 (finalize).
 *  - Player anchor present: use `computeFieldThruFromPlayerThru` — the turn-based
 *    field clock. Never depends on wall-clock once we have a player posting.
 *  - No player anchor (e.g. orphan / sim-to-tee-time): fall back to wall-clock
 *    derivation via `thruHoleAtTime`.
 */
export function computeRevealedHoles(
  competitor: RevealCompetitor,
  ctx: RevealContext,
): number[] {
  const stored = competitor.storedHoleScores;

  // Human: reveal everything the player has posted.
  if (competitor.isHuman) return stored ? [...stored] : [];

  // The turn-based field clock only has meaning once the round has started.
  if (!ctx.currentRoundStartedAt) return [];

  const teeTime = ctx.teeTimeByCompetitorId.get(competitor.competitorId);
  if (!teeTime) return [];

  // Player has finished the round — snap every AI to their final score.
  if (ctx.playerRoundComplete) {
    return stored ? stored.slice(0, 18) : [];
  }

  // Without a player anchor (player not in field, or not yet sequenced), we
  // fall back to wall-clock derivation so the legacy sim-to-tee-time path and
  // orphan events still animate. The live-round card path always sets a
  // playerThru + playerTeeTimeSlot, so this branch is rare in practice.
  if (ctx.playerThru === null || !ctx.playerTeeTimeSlot) {
    if (!stored || stored.length === 0) return [];
    const wallThru = thruHoleAtTime({
      groupTeeTimeSlot: teeTime,
      startedAt: ctx.currentRoundStartedAt,
      wallClock: ctx.wallClock,
    });
    return stored.slice(0, Math.min(wallThru, stored.length));
  }

  // Turn-based: the player's posted hole count drives the whole field.
  const thru = computeFieldThruFromPlayerThru(
    ctx.playerThru,
    ctx.playerTeeTimeSlot,
    teeTime,
  );
  if (!stored || stored.length === 0) return [];
  return stored.slice(0, Math.min(thru, stored.length));
}
