import { StatTile } from '../primitives/StatTile';
import { ProgressBar } from '../primitives/ProgressBar';

type CardStatusTileProps = {
  position: number | null;
  safeLine?: number;
};

export function CardStatusTile({ position, safeLine = 125 }: CardStatusTileProps) {
  const displayPosition = position ?? 0;
  const isSafe = position !== null && position <= safeLine;
  return (
    <StatTile
      label="Tour Card"
      footer={
        <span className="tabular">
          Position {position ?? '—'} / {safeLine} safe
          {position !== null ? (
            <span className={`ml-2 ${isSafe ? 'text-brand-400' : 'text-cut-line'}`}>
              {isSafe ? 'Safe' : 'Bubble'}
            </span>
          ) : null}
        </span>
      }
    >
      <div className="w-full">
        <ProgressBar position={displayPosition || 1} safeLine={safeLine} />
      </div>
    </StatTile>
  );
}
