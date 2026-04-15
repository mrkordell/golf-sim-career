import { CutChip } from '../../primitives/CutChip';
import { ScoreValue } from '../../primitives/ScoreValue';
import { holeParPrefix } from './holeMath';

type RoundHeaderProps = {
  eventName: string;
  roundNumber: number;
  thruHole: number;
  coursePar: number;
  currentRoundHoleScores: number[];
  cutlineScoreToPar: number | null;
  playerScoreToPar: number;
  playerStatus: 'active' | 'cut' | 'completed' | 'not_qualified';
  roundsCompleted: number;
};

function HoleDot({ state }: { state: 'done' | 'current' | 'pending' }) {
  if (state === 'done') {
    return <span className="size-1.5 rounded-full bg-brand-500" aria-hidden />;
  }
  if (state === 'current') {
    return (
      <span
        className="size-1.5 rounded-full bg-surface-2 ring-2 ring-brand-500/70"
        aria-hidden
      />
    );
  }
  return (
    <span className="size-1.5 rounded-full bg-surface-3 border border-hairline" aria-hidden />
  );
}

/**
 * Slim tournament-style header for the live round card. Three lines:
 *   1. Eyebrow: "{event} · Round N of 4"
 *   2. Primary: today to-par (large tabular) + "Thru N"
 *   3. Hole-dot indicator + cut chip (when applicable)
 *
 * Intentionally stripped of purse / course / firmness / wind — those live
 * on the event preview screen.
 */
export function RoundHeader({
  eventName,
  roundNumber,
  thruHole,
  coursePar,
  currentRoundHoleScores,
  cutlineScoreToPar,
  playerScoreToPar,
  playerStatus,
  roundsCompleted,
}: RoundHeaderProps) {
  const completedStrokes = currentRoundHoleScores.reduce((a, b) => a + b, 0);
  const parPrefix = holeParPrefix(coursePar, currentRoundHoleScores.length);
  const todayToPar = currentRoundHoleScores.length > 0 ? completedStrokes - parPrefix : null;

  return (
    <header className="py-3 border-b border-hairline flex flex-col gap-2">
      <p className="text-[11px] uppercase tracking-[0.18em] text-ink-tertiary">
        {eventName} · Round {roundNumber} of 4
      </p>
      <div className="flex items-baseline gap-3">
        <ScoreValue value={todayToPar} className="text-3xl font-semibold tabular-nums" />
        <span className="text-sm text-ink-secondary tabular-nums">
          Thru {thruHole}
        </span>
        <div className="ml-auto">
          <CutChip
            cutlineScoreToPar={cutlineScoreToPar}
            playerScoreToPar={playerScoreToPar}
            playerStatus={playerStatus}
            roundsCompleted={roundsCompleted}
          />
        </div>
      </div>
      <div
        className="flex items-center gap-1"
        aria-label={`Thru hole ${thruHole} of 18`}
      >
        {Array.from({ length: 18 }, (_, index) => {
          const holeNumber = index + 1;
          let state: 'done' | 'current' | 'pending' = 'pending';
          if (holeNumber <= thruHole) state = 'done';
          else if (holeNumber === thruHole + 1) state = 'current';
          return <HoleDot key={holeNumber} state={state} />;
        })}
      </div>
    </header>
  );
}
