import { StatTile } from '../primitives/StatTile';
import { Card } from '../primitives/Card';
import { formatMoney } from '../../lib/format';
import { FormSparkline } from './FormSparkline';

type OverviewPanelProps = {
  starts: number;
  wins: number;
  earnings: number;
  bestFinish: number | null;
  recentForm: number[];
  seasonYear: number;
  tourName: string;
  cutsMade: number;
  points: number;
};

export function OverviewPanel({
  starts,
  wins,
  earnings,
  bestFinish,
  recentForm,
  seasonYear,
  tourName,
  cutsMade,
  points,
}: OverviewPanelProps) {
  return (
    <div className="space-y-6">
      <h2 className="sr-only">Player Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatTile
          label="Career totals"
          footer="Career = current season (first season underway)"
        >
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-semibold tabular text-ink-primary">
              {starts}
            </span>
            <span className="text-sm text-ink-tertiary">
              starts · {wins} wins · {formatMoney(earnings)}
            </span>
          </div>
        </StatTile>
        <StatTile label="Best finish">
          <span className="text-3xl font-semibold tabular text-ink-primary">
            {bestFinish === null ? '—' : `T${bestFinish}`}
          </span>
        </StatTile>
        <StatTile label="Current form · last 5 finishes">
          <div className="flex items-center gap-3">
            <FormSparkline positions={recentForm} />
            <span className="text-xs text-ink-tertiary tabular">
              {recentForm.length === 0
                ? '—'
                : recentForm.map((n) => `T${n}`).join(' · ')}
            </span>
          </div>
        </StatTile>
      </div>

      <Card>
        <h3 className="text-sm font-semibold text-ink-primary">Season-by-season</h3>
        <div className="mt-4 overflow-x-auto rounded-[14px] border border-hairline">
          <table className="w-full border-collapse">
            <thead className="bg-surface-3">
              <tr>
                <th className="text-left text-[11px] uppercase tracking-[0.14em] text-ink-tertiary font-medium px-4 py-2">
                  Year
                </th>
                <th className="text-left text-[11px] uppercase tracking-[0.14em] text-ink-tertiary font-medium px-4 py-2">
                  Tour
                </th>
                <th className="text-left text-[11px] uppercase tracking-[0.14em] text-ink-tertiary font-medium px-4 py-2">
                  Starts
                </th>
                <th className="text-left text-[11px] uppercase tracking-[0.14em] text-ink-tertiary font-medium px-4 py-2">
                  Cuts
                </th>
                <th className="text-left text-[11px] uppercase tracking-[0.14em] text-ink-tertiary font-medium px-4 py-2">
                  Wins
                </th>
                <th className="text-left text-[11px] uppercase tracking-[0.14em] text-ink-tertiary font-medium px-4 py-2">
                  Points
                </th>
                <th className="text-left text-[11px] uppercase tracking-[0.14em] text-ink-tertiary font-medium px-4 py-2">
                  Earnings
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-hairline">
                <td className="px-4 py-2 text-sm tabular text-ink-primary">
                  {seasonYear}
                </td>
                <td className="px-4 py-2 text-sm text-ink-secondary">
                  {tourName}
                </td>
                <td className="px-4 py-2 text-sm tabular text-ink-primary">{starts}</td>
                <td className="px-4 py-2 text-sm tabular text-ink-primary">
                  {cutsMade}
                </td>
                <td className="px-4 py-2 text-sm tabular text-ink-primary">{wins}</td>
                <td className="px-4 py-2 text-sm tabular text-ink-primary">
                  {points.toLocaleString()}
                </td>
                <td className="px-4 py-2 text-sm tabular text-ink-primary">
                  {formatMoney(earnings)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-ink-tertiary mt-3">
          More seasons appear after season rollover.
        </p>
      </Card>
    </div>
  );
}
