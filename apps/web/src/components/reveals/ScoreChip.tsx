import type { ScoreChipEvent } from '../../hooks/useTickerAnimation';

const verbByKind: Record<ScoreChipEvent['kind'], string> = {
  eagle: 'eagled',
  birdie: 'birdied',
  par: 'pars',
  bogey: 'bogeyed',
  double: 'doubled',
};

const toneClass: Record<ScoreChipEvent['kind'], string> = {
  eagle: 'text-amber-300 border-amber-400/60 shadow-[0_0_20px_rgba(251,191,36,0.35)]',
  birdie: 'text-brand-400 border-brand-500/40',
  par: 'text-ink-secondary border-hairline',
  bogey: 'text-ink-tertiary border-hairline',
  double: 'text-signal-danger border-signal-danger/40',
};

type Props = { chip: ScoreChipEvent };

export function ScoreChip({ chip }: Props) {
  const verb = verbByKind[chip.kind];
  return (
    <div
      className={`pointer-events-none select-none rounded-full border bg-surface-1/90 backdrop-blur px-3 py-1.5 text-sm font-medium tabular-nums motion-safe:animate-[chip-float_1.4s_ease-out_forwards] ${toneClass[chip.kind]}`}
      role="status"
    >
      <span className="text-ink-primary font-semibold">{chip.competitorName}</span>{' '}
      <span>{verb}</span>{' '}
      <span>{chip.holeIndex}</span>
    </div>
  );
}
