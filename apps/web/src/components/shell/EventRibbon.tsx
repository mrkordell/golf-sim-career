import { Link } from '@tanstack/react-router';

import { useDashboardData } from '../../hooks/useDashboardData';
import { CutChip } from '../primitives/CutChip';
import { ScoreValue } from '../primitives/ScoreValue';

export function EventRibbon() {
  const { currentEvent } = useDashboardData();
  if (!currentEvent) return null;
  const { event, player, cutlineScoreToPar } = currentEvent;

  return (
    <Link
      to="/events/$eventId"
      params={{ eventId: event.id }}
      className="lg:hidden border-b border-hairline bg-surface-1 px-6 py-2 flex items-center gap-3 text-sm overflow-x-auto focus-ring"
    >
      <span className="text-ink-primary truncate">{event.name}</span>
      <span className="text-ink-tertiary">·</span>
      <span className="text-ink-secondary tabular">R{player.roundsCompleted}</span>
      <span className="text-ink-tertiary">·</span>
      <ScoreValue value={player.totalScoreToPar} />
      <CutChip
        cutlineScoreToPar={cutlineScoreToPar}
        playerScoreToPar={player.totalScoreToPar}
        playerStatus={player.status}
        roundsCompleted={player.roundsCompleted}
      />
    </Link>
  );
}
