import { StatTile } from '../primitives/StatTile';
import { formatMoney } from '../../lib/format';

type EarningsTileProps = {
  earnings: number;
  moneyRank: number | null;
};

export function EarningsTile({ earnings, moneyRank }: EarningsTileProps) {
  return (
    <StatTile
      label="Earnings"
      footer={
        moneyRank !== null ? (
          <span className="tabular">#{moneyRank} on money list</span>
        ) : (
          <span className="text-ink-tertiary">No earnings yet</span>
        )
      }
    >
      <span className="text-4xl font-mono tabular text-ink-primary">
        {formatMoney(earnings)}
      </span>
    </StatTile>
  );
}
