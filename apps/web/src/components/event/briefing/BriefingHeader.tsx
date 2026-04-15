import type { EventDetail } from '@golf-sim/shared';
import type { ReactNode } from 'react';

import { Chip } from '../../primitives/Chip';
import { CompletedPill } from '../../primitives/CompletedPill';
import { LivePill } from '../../primitives/LivePill';
import { ScheduledPill } from '../../primitives/ScheduledPill';

type BriefingHeaderProps = {
  courseName: string;
  roundNumber: number;
  totalRounds: number;
  status: EventDetail['event']['status'];
  conditionsChip?: ReactNode;
};

function statusPill(status: EventDetail['event']['status']) {
  if (status === 'scheduled') return <ScheduledPill />;
  if (status === 'in_progress') return <LivePill />;
  return <CompletedPill />;
}

export function BriefingHeader({
  courseName,
  roundNumber,
  totalRounds,
  status,
  conditionsChip,
}: BriefingHeaderProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Chip className="uppercase tracking-wider font-semibold">{courseName}</Chip>
      <h2 className="text-lg font-semibold text-ink-primary">
        Round {roundNumber} of {totalRounds}
      </h2>
      {statusPill(status)}
      {conditionsChip ? <div className="ml-auto">{conditionsChip}</div> : null}
    </div>
  );
}
