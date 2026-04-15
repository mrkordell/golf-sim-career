import { formatPosition, formatToPar } from '../../../lib/format';

type FinishHeroProps = {
  position: number;
  scoreToPar: number;
};

export function FinishHero({ position, scoreToPar }: FinishHeroProps) {
  return (
    <div className="card-surface p-8 text-center">
      <p className="text-[11px] uppercase tracking-wider text-ink-tertiary">Your finish</p>
      <p className="text-6xl font-semibold text-ink-primary tabular mt-2">
        {formatPosition(position)}
      </p>
      <p className="text-2xl font-mono tabular text-brand-400 mt-2">
        {formatToPar(scoreToPar)}
      </p>
    </div>
  );
}
