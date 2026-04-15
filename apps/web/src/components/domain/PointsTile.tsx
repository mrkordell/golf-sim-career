import { StatTile } from '../primitives/StatTile';

type PointsTileProps = {
  points: number;
  rank: number | null;
  fieldSize: number | null;
};

export function PointsTile({ points, rank, fieldSize }: PointsTileProps) {
  return (
    <StatTile
      label="Season Points"
      footer={
        rank !== null ? (
          <span className="tabular">
            #{rank}
            {fieldSize !== null ? ` of ${fieldSize}` : ''}
          </span>
        ) : (
          <span className="text-ink-tertiary">Awaiting first event</span>
        )
      }
    >
      <span className="text-4xl font-mono tabular text-ink-primary">
        {points.toLocaleString()}
      </span>
    </StatTile>
  );
}
