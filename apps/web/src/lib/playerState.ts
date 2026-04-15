import type {
  BootstrapResponse,
  Event as EventSummary,
  EventDetail,
  EventResultEntry,
} from '@golf-sim/shared';

/**
 * Player Journey state machine.
 *
 * One pure function resolves every combination of bootstrap + current event +
 * seen-flag state into a single discriminated union. The home hero, AppShell
 * chrome, and `/events/:id` index redirect all read from this.
 *
 * Precedence (highest first):
 *   cut-reveal-pending
 *   recap-pending
 *   round-active
 *   round-ready
 *   missed-cut
 *   round-complete-between
 *   event-week
 *   between-events
 *   idle
 */

export type PlayerStateKind =
  | 'between-events'
  | 'event-week'
  | 'round-ready'
  | 'round-active'
  | 'round-complete-between'
  | 'cut-reveal-pending'
  | 'missed-cut'
  | 'recap-pending'
  | 'idle';

export type PlayerState =
  | {
      kind: 'between-events';
      nextEvent: EventSummary;
      daysUntil: number;
      lastResult: EventResultEntry | null;
    }
  | {
      kind: 'event-week';
      event: EventSummary;
      hoursUntilFirstTee: number;
    }
  | {
      kind: 'round-ready';
      event: EventDetail;
      roundNumber: 1 | 2 | 3 | 4;
    }
  | {
      kind: 'round-active';
      event: EventDetail;
      roundNumber: 1 | 2 | 3 | 4;
      thruHole: number;
    }
  | {
      kind: 'round-complete-between';
      event: EventDetail;
      roundNumber: 1 | 2 | 3 | 4;
      nextRoundNumber: 2 | 3 | 4;
    }
  | {
      kind: 'cut-reveal-pending';
      event: EventDetail;
    }
  | {
      kind: 'missed-cut';
      event: EventDetail;
      nextEvent: EventSummary | null;
    }
  | {
      kind: 'recap-pending';
      event: EventDetail;
    }
  | { kind: 'idle' };

export type SeenFlagReader = {
  hasSeen: (key: 'cutSeenAt' | 'recapSeenAt', eventId: string) => boolean;
};

export type ResolvePlayerStateInput = {
  bootstrap: BootstrapResponse | undefined;
  currentEvent: EventDetail | undefined;
  lastResult: EventResultEntry | null;
  seenFlags: SeenFlagReader;
  /** Optional override for deterministic testing. */
  now?: Date;
};

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

function nextScheduledEventAfter(
  bootstrap: BootstrapResponse | undefined,
  reference: Date,
): EventSummary | null {
  if (!bootstrap) return null;
  const upcoming = bootstrap.schedule
    .filter((e) => new Date(e.startsAt).getTime() > reference.getTime())
    .sort(
      (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
    );
  return upcoming[0] ?? null;
}

function asRoundNumber(n: number): 1 | 2 | 3 | 4 {
  if (n <= 1) return 1;
  if (n === 2) return 2;
  if (n === 3) return 3;
  return 4;
}

/**
 * Determine whether the field has completed R2 (cutline set + any entries
 * flagged cut). When true and the player hasn't seen the takeover, we fire
 * `cut-reveal-pending`.
 */
function isCutFieldComplete(detail: EventDetail): boolean {
  if (detail.event.status !== 'in_progress') return false;
  if (detail.cutlineScoreToPar === null) return false;
  const anyCut = detail.leaderboard.some((l) => l.status === 'cut');
  if (!anyCut) return false;
  // Field-wide R2 finished: every competitor has a round 2 score or is cut.
  return detail.leaderboard.every(
    (l) => l.status === 'cut' || (l.rounds[1] !== null && l.thruRound >= 2),
  );
}

export function resolvePlayerState({
  bootstrap,
  currentEvent,
  lastResult,
  seenFlags,
  now = new Date(),
}: ResolvePlayerStateInput): PlayerState {
  // Idle: no bootstrap data at all, or no player/schedule and nothing to do.
  if (!bootstrap) return { kind: 'idle' };

  if (currentEvent) {
    const detail = currentEvent;
    const { event, player, leaderboard } = detail;

    // 1. cut-reveal-pending — highest precedence.
    if (
      isCutFieldComplete(detail) &&
      !seenFlags.hasSeen('cutSeenAt', event.id)
    ) {
      return { kind: 'cut-reveal-pending', event: detail };
    }

    // 2. recap-pending.
    if (
      event.status === 'completed' &&
      !seenFlags.hasSeen('recapSeenAt', event.id)
    ) {
      return { kind: 'recap-pending', event: detail };
    }

    const humanEntry = leaderboard.find((l) => l.isHuman);
    const currentRound = asRoundNumber(detail.currentRound);

    // 3. round-active — player is mid-round (posted some but not all 18).
    if (
      player.status === 'active' &&
      player.nextRoundNumber <= 4 &&
      humanEntry &&
      humanEntry.currentRoundHoleScores.length > 0 &&
      humanEntry.currentRoundHoleScores.length < 18
    ) {
      return {
        kind: 'round-active',
        event: detail,
        roundNumber: currentRound,
        thruHole: humanEntry.thruHole,
      };
    }

    // 4. round-ready — event live (or about to be) and player hasn't teed off
    // this round yet, with qualifying status.
    const startsAtMs = new Date(event.startsAt).getTime();
    const within2hOfStart = startsAtMs - now.getTime() <= 2 * HOUR_MS;
    const playerCanPlay =
      player.status === 'active' && player.qualified && player.nextRoundNumber <= 4;

    if (playerCanPlay) {
      const hasNoHolesThisRound =
        !humanEntry || humanEntry.currentRoundHoleScores.length === 0;

      if (
        event.status === 'in_progress' &&
        hasNoHolesThisRound &&
        // Previous round either doesn't apply (R1) or was completed.
        (currentRound === 1 ||
          (humanEntry && humanEntry.rounds[currentRound - 2] !== null))
      ) {
        return { kind: 'round-ready', event: detail, roundNumber: currentRound };
      }
      if (event.status === 'scheduled' && within2hOfStart) {
        return { kind: 'round-ready', event: detail, roundNumber: 1 };
      }
    }

    // 5. missed-cut.
    if (player.status === 'cut' && event.status === 'in_progress') {
      return {
        kind: 'missed-cut',
        event: detail,
        nextEvent: nextScheduledEventAfter(bootstrap, new Date(event.startsAt)),
      };
    }

    // 6. round-complete-between — player posted 18 on round n, next round not
    // yet started. Detect via rounds[] and nextRoundNumber.
    if (
      player.status === 'active' &&
      player.roundsCompleted >= 1 &&
      player.roundsCompleted <= 3 &&
      player.nextRoundNumber === player.roundsCompleted + 1 &&
      humanEntry &&
      humanEntry.currentRoundHoleScores.length === 0
    ) {
      const justCompleted = asRoundNumber(player.roundsCompleted);
      const next = (player.roundsCompleted + 1) as 2 | 3 | 4;
      return {
        kind: 'round-complete-between',
        event: detail,
        roundNumber: justCompleted,
        nextRoundNumber: next,
      };
    }

    // 7. event-week — event in the near future, player qualified to play.
    if (event.status === 'scheduled') {
      const hoursUntil = (startsAtMs - now.getTime()) / HOUR_MS;
      if (hoursUntil <= 48) {
        return {
          kind: 'event-week',
          event,
          hoursUntilFirstTee: hoursUntil,
        };
      }
    }
  }

  // 8. between-events — fall through when there's still a schedule.
  const nextEvent = nextScheduledEventAfter(bootstrap, now);
  if (nextEvent) {
    const daysUntil = Math.max(
      0,
      Math.round((new Date(nextEvent.startsAt).getTime() - now.getTime()) / DAY_MS),
    );
    return { kind: 'between-events', nextEvent, daysUntil, lastResult };
  }

  return { kind: 'idle' };
}
