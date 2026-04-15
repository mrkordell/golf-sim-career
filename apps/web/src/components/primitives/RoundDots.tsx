import { formatRoundDots } from '../../lib/format';

type RoundDotsProps = {
  rounds: Array<number | null>;
};

export function RoundDots({ rounds }: RoundDotsProps) {
  const { completed } = formatRoundDots(rounds);
  return (
    <div className="flex items-center gap-1.5" aria-label="Rounds completed">
      {completed.map((done, index) => (
        <div key={index} className="flex flex-col items-center gap-1">
          <span className="text-[10px] uppercase text-ink-tertiary tracking-wider">
            R{index + 1}
          </span>
          <span
            className={`size-2 rounded-full ${
              done ? 'bg-brand-500' : 'bg-surface-3 border border-hairline'
            }`}
          />
        </div>
      ))}
    </div>
  );
}
