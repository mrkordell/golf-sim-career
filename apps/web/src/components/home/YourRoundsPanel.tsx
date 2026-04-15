import type { EventDetail } from '@golf-sim/shared';
import { Link } from '@tanstack/react-router';

import { formatPosition, formatToPar } from '../../lib/format';
import { ScoreValue } from '../primitives/ScoreValue';

type Props = {
  event: EventDetail;
};

type RoundRowState =
  | { kind: 'complete'; score: number; scoreToPar: number | null }
  | { kind: 'active'; thru: number }
  | { kind: 'scheduled'; teeTime: string | null };

function rowState(
  roundNumber: 1 | 2 | 3 | 4,
  event: EventDetail,
): RoundRowState {
  const human = event.leaderboard.find((l) => l.isHuman);
  const score = human?.rounds[roundNumber - 1] ?? null;
  if (score !== null && human) {
    return {
      kind: 'complete',
      score,
      scoreToPar: score - event.course.par,
    };
  }
  const isCurrent = event.currentRound === roundNumber;
  if (
    isCurrent &&
    human &&
    human.currentRoundHoleScores.length > 0 &&
    human.currentRoundHoleScores.length < 18
  ) {
    return { kind: 'active', thru: human.thruHole };
  }
  const schedule = event.player.schedule.find((s) => s.roundNumber === roundNumber);
  return { kind: 'scheduled', teeTime: schedule?.teeTimeSlot ?? null };
}

function RoundRow({
  event,
  roundNumber,
}: {
  event: EventDetail;
  roundNumber: 1 | 2 | 3 | 4;
}) {
  const state = rowState(roundNumber, event);
  const human = event.leaderboard.find((l) => l.isHuman);

  // Position is only meaningful after the round has scored something.
  const showPosition =
    state.kind === 'complete' || state.kind === 'active';
  const destination =
    state.kind === 'active' ? '/events/$eventId/card' : '/events/$eventId/leaderboard';

  return (
    <Link
      to={destination}
      params={{ eventId: event.event.id }}
      className="focus-ring flex items-center gap-3 px-3 py-2.5 rounded-md hover:bg-surface-2/60 transition-colors"
    >
      <span className="w-10 text-xs uppercase tracking-wider text-ink-tertiary tabular-nums">
        R{roundNumber}
      </span>
      <span className="flex-1 min-w-0 text-sm">
        {state.kind === 'complete' ? (
          <span className="flex items-center gap-2">
            <span className="font-mono tabular-nums text-ink-primary">{state.score}</span>
            <ScoreValue value={state.scoreToPar} className="text-xs" />
          </span>
        ) : state.kind === 'active' ? (
          <span className="text-brand-400">In progress · thru {state.thru}</span>
        ) : state.teeTime ? (
          <span className="text-ink-tertiary tabular-nums">Tee {state.teeTime}</span>
        ) : (
          <span className="text-ink-tertiary">—</span>
        )}
      </span>
      <span className="w-16 text-right text-xs text-ink-tertiary tabular-nums">
        {showPosition && human ? formatPosition(human.position) : ''}
      </span>
    </Link>
  );
}

/**
 * 4-row mini scorecard for the current event. Each row is a portal: completed
 * or current-round rows open the card; future rows open the leaderboard.
 */
export function YourRoundsPanel({ event }: Props) {
  const human = event.leaderboard.find((l) => l.isHuman);
  return (
    <section aria-label="Your rounds" className="card-surface p-5 flex flex-col gap-2">
      <header className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-ink-secondary">
          Your rounds
        </h2>
        {human ? (
          <span className="text-xs text-ink-tertiary tabular-nums">
            {formatPosition(human.position)} · {formatToPar(human.totalScoreToPar)}
          </span>
        ) : null}
      </header>
      <ul className="flex flex-col">
        {([1, 2, 3, 4] as const).map((n) => (
          <li key={n}>
            <RoundRow event={event} roundNumber={n} />
          </li>
        ))}
      </ul>
    </section>
  );
}
