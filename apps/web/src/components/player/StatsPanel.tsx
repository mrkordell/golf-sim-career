import { StatTile } from '../primitives/StatTile';
import { Card } from '../primitives/Card';

type TourSplit = {
  tourName: string;
  starts: number;
  bestFinish: number;
  avgScoreToPar: number;
};

type StatsPanelProps = {
  scoringAvg: number | null;
  cutPct: number | null;
  t10Pct: number | null;
  winPct: number | null;
  tourSplits: TourSplit[] | null;
};

function formatAvg(n: number | null): string {
  if (n === null) return '—';
  const sign = n > 0 ? '+' : n < 0 ? '' : '';
  return `${sign}${n.toFixed(1)}`;
}

function formatPct(n: number | null): string {
  if (n === null) return '—';
  return `${n.toFixed(0)}%`;
}

export function StatsPanel({
  scoringAvg,
  cutPct,
  t10Pct,
  winPct,
  tourSplits,
}: StatsPanelProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatTile label="Scoring avg · to par">
          <span className="text-3xl font-semibold tabular text-ink-primary">
            {formatAvg(scoringAvg)}
          </span>
        </StatTile>
        <StatTile label="Cuts made %">
          <span className="text-3xl font-semibold tabular text-ink-primary">
            {formatPct(cutPct)}
          </span>
        </StatTile>
        <StatTile label="Top 10 %">
          <span className="text-3xl font-semibold tabular text-ink-primary">
            {formatPct(t10Pct)}
          </span>
        </StatTile>
        <StatTile label="Win %">
          <span className="text-3xl font-semibold tabular text-ink-primary">
            {formatPct(winPct)}
          </span>
        </StatTile>
      </div>

      {/* Per-tour splits only render when more than one tour has appeared in
          results this career — otherwise the split would repeat the totals. */}
      {tourSplits && tourSplits.length > 0 ? (
        <Card>
          <h3 className="text-sm font-semibold text-ink-primary">By tour</h3>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {tourSplits.map((split) => (
              <div
                key={split.tourName}
                className="rounded-[14px] border border-hairline p-4"
              >
                <p className="text-sm font-semibold text-ink-primary">
                  {split.tourName}
                </p>
                <p className="text-xs text-ink-tertiary tabular mt-1">
                  {split.starts} starts · best T{split.bestFinish} · avg{' '}
                  {formatAvg(split.avgScoreToPar)}
                </p>
              </div>
            ))}
          </div>
        </Card>
      ) : null}
    </div>
  );
}
