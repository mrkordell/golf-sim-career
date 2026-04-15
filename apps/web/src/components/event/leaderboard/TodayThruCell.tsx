import type { LeaderboardEntry, PlayerRoundScheduleEntry } from '@golf-sim/shared';

import { ScoreValue } from '../../primitives/ScoreValue';

type TodayThruCellProps = {
  entry: LeaderboardEntry;
  schedule: PlayerRoundScheduleEntry | null;
};

/**
 * Three distinct states for the "today / thru" column:
 *   - Hasn't teed off yet → tee time (if we have one) or em dash
 *   - Mid-round           → score + "thru N"
 *   - Finished the round  → score + "F"
 * Kept in a specialized cell wrapper so the table column cell renderer stays
 * a one-liner.
 */
export function TodayThruCell({ entry, schedule }: TodayThruCellProps) {
  const { thruHole, scoreTodayToPar } = entry;

  if (thruHole === 0) {
    // Prefer the competitor's own tee time (sent for every field member on
    // the leaderboard payload) so groups teeing off behind the player are
    // clearly visible as "Tee HH:MM" instead of a generic "Pre-round". The
    // human's schedule prop is a fallback for the player's own row and for
    // historical callers that didn't populate currentRoundTeeTimeSlot.
    const teeTime = entry.currentRoundTeeTimeSlot ?? schedule?.teeTimeSlot ?? null;
    return (
      <div className="flex flex-col leading-tight">
        <span className="font-mono tabular text-ink-tertiary">—</span>
        <span className="text-[11px] text-ink-tertiary tabular">
          {teeTime ? `Tee ${teeTime}` : 'Pre-round'}
        </span>
      </div>
    );
  }

  const thruLabel = thruHole === 18 ? 'F' : `thru ${thruHole}`;
  return (
    <div className="flex flex-col leading-tight">
      <ScoreValue value={scoreTodayToPar ?? null} className="font-semibold" />
      <span className="text-[11px] text-ink-tertiary tabular">{thruLabel}</span>
    </div>
  );
}
