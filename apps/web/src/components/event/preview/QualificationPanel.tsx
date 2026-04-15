import type { EventDetail } from '@golf-sim/shared';

import { Card } from '../../primitives/Card';

type QualificationPanelProps = {
  event: EventDetail;
};

export function QualificationPanel({ event }: QualificationPanelProps) {
  const { player } = event;
  const tone = player.qualified
    ? 'text-brand-400 border-brand-500/40 bg-brand-600/10'
    : 'text-cut-line border-cut-line/40 bg-cut-line/5';

  return (
    <Card>
      <p className="text-[11px] uppercase tracking-wider text-ink-tertiary">Qualification</p>
      <span
        className={`mt-2 inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${tone}`}
      >
        {player.qualified ? 'Qualified' : 'Not qualified'}
      </span>
      <p className="text-sm text-ink-secondary mt-3 leading-relaxed">
        {player.qualificationReason ?? 'Qualification rule unavailable.'}
      </p>
    </Card>
  );
}
