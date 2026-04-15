import { useParams } from '@tanstack/react-router';

import { useEvent } from '../../../hooks/useEvent';
import { ScoreValue } from '../../primitives/ScoreValue';
import { formatMoney } from '../../../lib/format';
import { FinishHero } from './FinishHero';
import { RecapStatTile } from './RecapStatTile';
import { WinnerCallout } from './WinnerCallout';

export function RecapPage() {
  const { eventId } = useParams({ from: '/events/$eventId' });
  const { event, isLoading } = useEvent(eventId);

  if (isLoading || !event) {
    return <p className="text-ink-secondary">Loading recap…</p>;
  }

  if (event.event.status !== 'completed') {
    return (
      <div className="card-surface p-8 text-center">
        <p className="text-ink-secondary">Recap available after final round.</p>
      </div>
    );
  }

  const human = event.leaderboard.find((l) => l.isHuman);
  const winner = event.leaderboard.find((l) => l.position === 1);
  const rounds = human?.rounds ?? [null, null, null, null];

  return (
    <div className="flex flex-col gap-6">
      {human ? (
        <FinishHero position={human.position} scoreToPar={human.totalScoreToPar} />
      ) : (
        <p className="text-ink-secondary">You did not compete in this event.</p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Points / money aren't surfaced on EventDetail directly — when the
            backend includes them on completed events we can drop in real
            values. For now we show what we have. */}
        <RecapStatTile label="Total Strokes" value={human?.totalStrokes ?? '—'} />
        <RecapStatTile label="Purse" value={formatMoney(event.event.purse)} />
        <RecapStatTile
          label="Field"
          value={event.event.fieldSize}
          footer="Season movement appears on the Dashboard."
        />
      </div>

      <div>
        <p className="text-[11px] uppercase tracking-wider text-ink-tertiary mb-2">
          Round-by-round
        </p>
        <div className="grid grid-cols-4 gap-3">
          {rounds.map((round, index) => (
            <div
              key={index}
              className="card-surface p-4 flex flex-col items-center gap-1"
            >
              <span className="text-[10px] uppercase tracking-wider text-ink-tertiary">
                R{index + 1}
              </span>
              <ScoreValue value={round === null ? null : round} className="text-lg" />
            </div>
          ))}
        </div>
      </div>

      {winner ? (
        <WinnerCallout name={winner.competitorName} scoreToPar={winner.totalScoreToPar} />
      ) : null}
    </div>
  );
}
