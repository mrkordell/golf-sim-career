import { formatToPar } from '../../../lib/format';

type RoundSelectorChipsProps = {
  rounds: Array<number | null>;
  coursePar: number;
  nextRoundNumber: number;
};

/**
 * Read-only strip of round chips. The chip for the round currently being
 * entered gets the brand highlight; posted rounds show their to-par delta.
 */
export function RoundSelectorChips({
  rounds,
  coursePar,
  nextRoundNumber,
}: RoundSelectorChipsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {rounds.map((round, index) => {
        const roundNumber = index + 1;
        const isPosted = round !== null;
        const isEntering = roundNumber === nextRoundNumber;
        const isLocked = !isPosted && !isEntering;
        const tone = isEntering
          ? 'bg-brand-500 text-surface-0 border-brand-500 font-semibold'
          : isPosted
            ? 'bg-surface-2 text-ink-primary border-hairline'
            : 'bg-surface-2 text-ink-tertiary border-hairline';
        return (
          <span
            key={roundNumber}
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm border tabular ${tone}`}
          >
            <span>R{roundNumber}</span>
            {isPosted ? (
              <>
                <span aria-hidden>✓</span>
                <span className="font-mono">{formatToPar((round as number) - coursePar)}</span>
              </>
            ) : isEntering ? (
              <span>entering</span>
            ) : isLocked ? (
              <span className="text-ink-tertiary">locked</span>
            ) : null}
          </span>
        );
      })}
    </div>
  );
}
