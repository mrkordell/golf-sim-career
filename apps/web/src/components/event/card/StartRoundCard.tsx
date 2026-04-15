import type { EventDetail, RoundSetup } from '@golf-sim/shared';

import { Button } from '../../primitives/Button';
import { Card } from '../../primitives/Card';
import { Chip } from '../../primitives/Chip';

type StartRoundCardProps = {
  event: EventDetail;
  roundNumber: number;
  setup: RoundSetup | null;
  starting: boolean;
  error: string | null;
  onStart: () => void;
};

export function StartRoundCard({
  event,
  roundNumber,
  setup,
  starting,
  error,
  onStart,
}: StartRoundCardProps) {
  const { course, player } = event;
  const schedule = player.schedule[roundNumber - 1] ?? null;

  return (
    <Card className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <span className="text-[11px] uppercase tracking-[0.14em] text-ink-tertiary">
          Ready to play
        </span>
        <h2 className="text-2xl font-semibold text-ink-primary">
          Round {roundNumber} · {course.name}
        </h2>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
        <div className="flex flex-col gap-1">
          <span className="text-ink-tertiary text-[11px] uppercase tracking-wider">Par</span>
          <span className="text-ink-primary tabular">{course.par}</span>
        </div>
        {setup ? (
          <>
            <div className="flex flex-col gap-1">
              <span className="text-ink-tertiary text-[11px] uppercase tracking-wider">Pins</span>
              <span className="text-ink-primary">{setup.pinPositionLabel}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-ink-tertiary text-[11px] uppercase tracking-wider">Wind</span>
              <span className="text-ink-primary tabular">
                {setup.windSpeedMin}–{setup.windSpeedMax} {setup.windDirection}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-ink-tertiary text-[11px] uppercase tracking-wider">Greens</span>
              <span className="text-ink-primary capitalize">
                {setup.greenSpeed} · {setup.firmness}
              </span>
            </div>
          </>
        ) : null}
      </div>

      {schedule ? (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Chip>Tee {schedule.teeTimeSlot}</Chip>
          <Chip>Group {schedule.groupNumber}</Chip>
          <span className="text-ink-tertiary">with</span>
          {schedule.playingPartners.map((p) => (
            <span key={p.competitorId} className="text-ink-secondary">
              {p.name}
            </span>
          ))}
        </div>
      ) : null}

      {error ? (
        <div className="rounded-[10px] border border-over-par/40 bg-over-par/10 text-over-par px-3 py-2 text-sm">
          {error}
        </div>
      ) : null}

      <Button
        onClick={onStart}
        disabled={starting}
        className="w-full h-12 text-base"
      >
        {starting ? 'Starting…' : `Start Round ${roundNumber}`}
      </Button>
    </Card>
  );
}
