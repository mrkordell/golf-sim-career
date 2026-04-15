import { formatMoney } from '../../lib/format';

type SeasonStatLineProps = {
  starts: number;
  cuts: number;
  wins: number;
  earnings: number;
};

export function SeasonStatLine({ starts, cuts, wins, earnings }: SeasonStatLineProps) {
  return (
    <p className="text-sm text-ink-secondary tabular">
      {starts} starts · {cuts} cuts · {wins} wins · {formatMoney(earnings)}
    </p>
  );
}
