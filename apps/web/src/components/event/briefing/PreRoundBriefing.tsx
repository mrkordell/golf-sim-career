import type { EventDetail, Player } from '@golf-sim/shared';

import { Card } from '../../primitives/Card';
import { Chip } from '../../primitives/Chip';
import { BriefingHeader } from './BriefingHeader';
import { CopySetupButton } from './CopySetupButton';
import { EmptyBriefing } from './EmptyBriefing';
import { GSProSetupTable } from './GSProSetupTable';
import { StartRoundButton } from './StartRoundButton';
import { TeeTimeCard } from './TeeTimeCard';
import { ViewLeaderboardButton } from './ViewLeaderboardButton';

type PreRoundBriefingProps = {
  event: EventDetail;
  player: Player | null;
};

const TOTAL_ROUNDS = 4;

/**
 * Shows the setup, tee time, and CTAs for the player's next enterable round.
 * Falls back to <EmptyBriefing> when the event is complete or the data we
 * need for this round is missing.
 */
export function PreRoundBriefing({ event, player }: PreRoundBriefingProps) {
  const { event: e, course, player: status, roundSetups } = event;

  const allRoundsPosted = status.roundsCompleted >= TOTAL_ROUNDS;
  if (e.status === 'completed' || allRoundsPosted) {
    return <EmptyBriefing eventId={e.id} />;
  }

  const nextRoundNumber = Math.min(Math.max(status.nextRoundNumber, 1), TOTAL_ROUNDS);
  const setup = roundSetups[nextRoundNumber - 1] ?? null;
  const schedule = status.schedule[nextRoundNumber - 1] ?? null;

  if (!setup) {
    return <EmptyBriefing eventId={e.id} message="Round setup not available yet." />;
  }

  const canEnter = status.status === 'active' && status.qualified;

  const conditionsChip = (
    <Chip>
      <span className="text-ink-secondary">{e.conditionsLabel}</span>
      {e.conditionsModifier !== 0 ? (
        <span
          className={`ml-1 tabular-nums ${
            e.conditionsModifier > 0 ? 'text-amber-400' : 'text-brand-400'
          }`}
        >
          {e.conditionsModifier > 0 ? '+' : ''}
          {e.conditionsModifier.toFixed(1)}
        </span>
      ) : null}
    </Chip>
  );

  return (
    <Card id="briefing" className="p-6 flex flex-col gap-6">
      <BriefingHeader
        courseName={course.name}
        roundNumber={nextRoundNumber}
        totalRounds={TOTAL_ROUNDS}
        status={e.status}
        conditionsChip={conditionsChip}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        <GSProSetupTable course={course} setup={setup} />
        <TeeTimeCard
          roundNumber={nextRoundNumber}
          schedule={schedule}
          scoringAverageMean={player?.scoringAverageMean ?? null}
          conditionsModifier={e.conditionsModifier}
          coursePar={course.par}
        />
      </div>

      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
        <CopySetupButton eventId={e.id} />
        {canEnter ? (
          <StartRoundButton eventId={e.id} roundNumber={nextRoundNumber} />
        ) : (
          <ViewLeaderboardButton eventId={e.id} />
        )}
      </div>
    </Card>
  );
}
