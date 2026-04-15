import { useDashboardData } from '../../hooks/useDashboardData';
import { useScoringHistory } from '../../hooks/usePlayer';
import { Card } from '../primitives/Card';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatDiff(n: number): string {
  const sign = n > 0 ? '+' : '';
  return `${sign}${n.toFixed(1)}`;
}

export function RecentRoundsCard() {
  const { bootstrap } = useDashboardData();
  const player = bootstrap?.player ?? null;
  const { data, isLoading } = useScoringHistory(player !== null);

  const courseById = new Map(
    (bootstrap?.courses ?? []).map((c) => [c.id, c.name] as const),
  );

  const rows = (data ?? []).slice(0, 10);

  return (
    <Card>
      <h2 className="text-lg font-semibold text-ink-primary">Recent rounds</h2>
      <p className="mt-1 text-sm text-ink-secondary">
        Last 10 posted rounds. Used to recalibrate your handicap.
      </p>

      {player === null ? (
        <p className="mt-4 text-sm text-ink-tertiary">Onboard first to see rounds.</p>
      ) : isLoading ? (
        <p className="mt-4 text-sm text-ink-tertiary">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="mt-4 text-sm text-ink-tertiary">
          No posted rounds yet. Your first round after your next event will appear here.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm tabular">
            <thead>
              <tr className="text-[11px] uppercase tracking-[0.14em] text-ink-tertiary text-left">
                <th className="py-2 font-medium">Date</th>
                <th className="py-2 font-medium">Course</th>
                <th className="py-2 font-medium text-right">Gross</th>
                <th className="py-2 font-medium text-right">Diff</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((entry) => (
                <tr key={entry.id} className="border-t border-hairline">
                  <td className="py-2 text-ink-secondary">{formatDate(entry.postedAt)}</td>
                  <td className="py-2 text-ink-primary">
                    {courseById.get(entry.courseId) ?? entry.courseId.slice(0, 8)}
                  </td>
                  <td className="py-2 text-ink-primary text-right">
                    {entry.grossStrokes}
                  </td>
                  <td className="py-2 text-ink-primary text-right">
                    {formatDiff(entry.scoreDifferential)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
