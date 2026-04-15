import type { EventDetail } from '@golf-sim/shared';
import { Link } from '@tanstack/react-router';

import { Button } from '../primitives/Button';
import { Chip } from '../primitives/Chip';
import { CutChip } from '../primitives/CutChip';
import { RoundDots } from '../primitives/RoundDots';
import { ScheduledPill } from '../primitives/ScheduledPill';
import { LivePill } from '../primitives/LivePill';
import { CompletedPill } from '../primitives/CompletedPill';
import { ScoreValue } from '../primitives/ScoreValue';
import { formatPosition } from '../../lib/format';

type CurrentEventHeroProps = {
  event: EventDetail;
  standingPosition?: number | null;
};

function statusPill(status: EventDetail['event']['status']) {
  if (status === 'scheduled') return <ScheduledPill />;
  if (status === 'in_progress') return <LivePill />;
  return <CompletedPill />;
}

function ctaLabel(status: EventDetail['event']['status'], nextRound: number) {
  if (status === 'completed') return 'View Recap';
  if (status === 'scheduled') return 'Preview Field';
  return `Enter Round ${Math.min(nextRound, 4)}`;
}

export function CurrentEventHero({ event, standingPosition }: CurrentEventHeroProps) {
  const { event: e, course, player, leaderboard, cutlineScoreToPar } = event;
  const startDate = new Date(e.startsAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <section
      className="card-surface relative col-span-12 min-h-[200px] overflow-hidden p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6"
      style={{
        backgroundImage:
          'radial-gradient(circle at 0% 0%, rgba(30, 139, 92, 0.12), transparent 45%)',
      }}
    >
      <div className="lg:col-span-8 flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Chip className="uppercase tracking-wider">
            {e.isMajor ? 'Major' : e.eventType.replace('_', ' ')}
          </Chip>
          {statusPill(e.status)}
        </div>
        <div>
          <h1 className="text-3xl md:text-4xl font-semibold text-ink-primary leading-tight">
            {e.name}
          </h1>
          <p className="mt-1 text-ink-secondary">
            {course.name} · Par {course.par} · {startDate}
          </p>
        </div>
        <div>
          <Link
            to={
              e.status === 'completed'
                ? '/events/$eventId/recap'
                : e.status === 'scheduled'
                  ? '/events/$eventId/preview'
                  : '/events/$eventId/card'
            }
            params={{ eventId: e.id }}
          >
            <Button>{ctaLabel(e.status, player.nextRoundNumber)}</Button>
          </Link>
        </div>
      </div>

      <div className="lg:col-span-4 flex flex-col gap-3 lg:items-end">
        <ScoreValue
          value={player.totalScoreToPar}
          className="text-5xl md:text-6xl font-semibold"
        />
        <RoundDots rounds={leaderboard.find((l) => l.isHuman)?.rounds ?? [null, null, null, null]} />
        <CutChip
          cutlineScoreToPar={cutlineScoreToPar}
          playerScoreToPar={player.totalScoreToPar}
          playerStatus={player.status}
          roundsCompleted={player.roundsCompleted}
        />
        <span className="text-sm text-ink-secondary tabular">
          {formatPosition(
            leaderboard.find((l) => l.isHuman)?.position ?? standingPosition ?? null,
          )}{' '}
          of {e.fieldSize}
        </span>
      </div>
    </section>
  );
}
