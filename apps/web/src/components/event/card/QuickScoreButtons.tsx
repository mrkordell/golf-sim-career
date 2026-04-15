type QuickScoreBaseProps = {
  par: number;
  disabled?: boolean;
  onPick: (strokes: number) => void;
};

/**
 * Base button — each named wrapper below supplies its own label, offset from
 * par, and color tokens. Per the coding standards we prefer five specialized
 * wrappers to one looped component with a variant-forest.
 */
function QuickScoreBase({
  label,
  strokes,
  toneClass,
  disabled,
  onClick,
}: {
  label: string;
  strokes: number;
  toneClass: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled || strokes < 1}
      onClick={onClick}
      className={`focus-ring h-10 px-4 rounded-full text-sm font-semibold transition disabled:opacity-40 disabled:cursor-not-allowed ${toneClass}`}
      aria-label={`${label} (${strokes} strokes)`}
    >
      {label}
    </button>
  );
}

export function EagleButton({ par, disabled, onPick }: QuickScoreBaseProps) {
  const strokes = par - 2;
  return (
    <QuickScoreBase
      label="Eagle"
      strokes={strokes}
      toneClass="bg-gold-500/10 text-gold-500 hover:bg-gold-500/20"
      disabled={disabled}
      onClick={() => onPick(strokes)}
    />
  );
}

export function BirdieButton({ par, disabled, onPick }: QuickScoreBaseProps) {
  const strokes = par - 1;
  return (
    <QuickScoreBase
      label="Birdie"
      strokes={strokes}
      toneClass="bg-brand-500/10 text-brand-500 hover:bg-brand-500/20"
      disabled={disabled}
      onClick={() => onPick(strokes)}
    />
  );
}

export function ParButton({ par, disabled, onPick }: QuickScoreBaseProps) {
  return (
    <QuickScoreBase
      label="Par"
      strokes={par}
      toneClass="bg-surface-2 text-ink-primary border border-hairline hover:bg-surface-3"
      disabled={disabled}
      onClick={() => onPick(par)}
    />
  );
}

export function BogeyButton({ par, disabled, onPick }: QuickScoreBaseProps) {
  const strokes = par + 1;
  return (
    <QuickScoreBase
      label="Bogey"
      strokes={strokes}
      toneClass="bg-over-par/10 text-over-par hover:bg-over-par/20"
      disabled={disabled}
      onClick={() => onPick(strokes)}
    />
  );
}

export function DoubleButton({ par, disabled, onPick }: QuickScoreBaseProps) {
  const strokes = par + 2;
  return (
    <QuickScoreBase
      label="Double"
      strokes={strokes}
      toneClass="bg-over-par/10 text-over-par hover:bg-over-par/20"
      disabled={disabled}
      onClick={() => onPick(strokes)}
    />
  );
}

export function QuickScoreButtons({ par, disabled, onPick }: QuickScoreBaseProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <EagleButton par={par} disabled={disabled} onPick={onPick} />
      <BirdieButton par={par} disabled={disabled} onPick={onPick} />
      <ParButton par={par} disabled={disabled} onPick={onPick} />
      <BogeyButton par={par} disabled={disabled} onPick={onPick} />
      <DoubleButton par={par} disabled={disabled} onPick={onPick} />
    </div>
  );
}
