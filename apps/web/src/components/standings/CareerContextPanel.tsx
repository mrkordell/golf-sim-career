import type { CareerStatus } from '@golf-sim/shared';

import { Card } from '../primitives/Card';
import { Chip } from '../primitives/Chip';

type CareerContextPanelProps = {
  careerStatus: CareerStatus;
};

function humanizeOutcome(kind: string): string {
  return kind.replaceAll('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export function CareerContextPanel({ careerStatus }: CareerContextPanelProps) {
  const { latestOutcome } = careerStatus;
  return (
    <Card>
      <h3 className="text-sm font-semibold text-ink-primary">Career Context</h3>
      <p className="text-xs text-ink-tertiary mt-1">
        {careerStatus.currentTourName} · {careerStatus.seasonYear}
      </p>
      <p className="mt-3 text-sm text-ink-secondary leading-relaxed">
        {careerStatus.targetDescription}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Chip>
          Standing:{' '}
          <span className="tabular ml-1">
            {careerStatus.currentStandingPosition ?? 'N/A'}
          </span>
        </Chip>
        <Chip>
          Target line:{' '}
          <span className="tabular ml-1">{careerStatus.targetLine}</span>
        </Chip>
      </div>
      {latestOutcome ? (
        <div className="mt-4 rounded-[14px] border border-hairline bg-brand-500/5 p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-brand-400 font-medium">
            {humanizeOutcome(latestOutcome.outcomeType)}
          </p>
          <p className="mt-1 text-sm text-ink-secondary">
            Finished {latestOutcome.finalPosition} on the{' '}
            {latestOutcome.tourName} and earned {latestOutcome.nextTourName}{' '}
            status.
          </p>
        </div>
      ) : (
        <p className="mt-4 text-xs text-ink-tertiary">
          No completed tour outcome yet — keep posting rounds.
        </p>
      )}
    </Card>
  );
}
