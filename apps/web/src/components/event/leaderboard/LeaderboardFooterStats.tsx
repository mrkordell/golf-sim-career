import type { LeaderboardEntry } from '@golf-sim/shared';

import { formatToPar } from '../../../lib/format';

type LeaderboardFooterStatsProps = {
  entries: LeaderboardEntry[];
};

export function LeaderboardFooterStats({ entries }: LeaderboardFooterStatsProps) {
  const fieldSize = entries.length;
  const allRounds = entries.flatMap((e) => e.rounds).filter((r): r is number => r !== null);
  const minRound = allRounds.length > 0 ? Math.min(...allRounds) : null;
  const totals = entries.map((e) => e.totalScoreToPar);
  const avg =
    totals.length > 0 ? Math.round(totals.reduce((a, b) => a + b, 0) / totals.length) : null;

  return (
    <p className="mt-3 text-xs text-ink-tertiary tabular">
      Field: {fieldSize} · Low round: {minRound === null ? '—' : formatToPar(minRound)} · Avg:{' '}
      {avg === null ? '—' : formatToPar(avg)}
    </p>
  );
}
