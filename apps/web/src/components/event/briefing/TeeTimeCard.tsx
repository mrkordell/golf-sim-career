import type { PlayerRoundScheduleEntry } from '@golf-sim/shared';

import { PlayingPartnerList } from './PlayingPartnerList';
import { TargetScoreChip } from './TargetScoreChip';

type TeeTimeCardProps = {
  roundNumber: number;
  schedule: PlayerRoundScheduleEntry | null;
  scoringAverageMean: number | null | undefined;
  conditionsModifier: number;
  coursePar: number;
};

export function TeeTimeCard({
  roundNumber,
  schedule,
  scoringAverageMean,
  conditionsModifier,
  coursePar,
}: TeeTimeCardProps) {
  if (!schedule) {
    return (
      <div className="bg-surface-2 rounded-[12px] p-4 border border-hairline">
        <p className="text-[11px] uppercase tracking-wider text-ink-tertiary">Your Tee Time</p>
        <p className="text-sm text-ink-secondary mt-2">Schedule pending.</p>
      </div>
    );
  }

  const { teeTimeSlot, groupNumber, playingPartners } = schedule;
  const partnerNames = playingPartners.map((p) => p.name).join(', ') || 'no partners';

  return (
    <div className="bg-surface-2 rounded-[12px] p-4 border border-hairline flex flex-col gap-3">
      <p className="text-[11px] uppercase tracking-wider text-ink-tertiary">Your Tee Time</p>
      <span className="sr-only">
        {`Your tee time for round ${roundNumber}: ${teeTimeSlot}, group ${groupNumber}, playing with ${partnerNames}.`}
      </span>
      <div className="flex items-baseline gap-3">
        <span className="text-2xl font-semibold text-ink-primary tabular-nums">{teeTimeSlot}</span>
        <span className="text-sm text-ink-secondary tabular-nums">Group {groupNumber}</span>
      </div>
      <div className="flex flex-col gap-1.5">
        <p className="text-[11px] uppercase tracking-wider text-ink-tertiary">Playing With</p>
        <PlayingPartnerList partners={playingPartners} />
      </div>
      <div className="pt-2 border-t border-hairline/60">
        <TargetScoreChip
          scoringAverageMean={scoringAverageMean}
          conditionsModifier={conditionsModifier}
          coursePar={coursePar}
        />
      </div>
    </div>
  );
}
