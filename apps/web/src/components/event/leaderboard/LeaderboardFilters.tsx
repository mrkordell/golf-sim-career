export type CutFilter = 'all' | 'made' | 'missed';

type LeaderboardFiltersProps = {
  counts: { all: number; made: number; missed: number };
  value: CutFilter;
  onChange: (next: CutFilter) => void;
  currentRound: number;
};

function SegButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-1.5 text-sm rounded-[8px] focus-ring transition-colors ${
        active
          ? 'bg-brand-500 text-surface-0 font-semibold'
          : 'text-ink-secondary hover:text-ink-primary'
      }`}
    >
      {children}
    </button>
  );
}

export function LeaderboardFilters({
  counts,
  value,
  onChange,
  currentRound,
}: LeaderboardFiltersProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
      <div className="inline-flex items-center gap-1 bg-surface-2 border border-hairline rounded-[10px] p-1">
        <SegButton active={value === 'all'} onClick={() => onChange('all')}>
          All {counts.all}
        </SegButton>
        <SegButton active={value === 'made'} onClick={() => onChange('made')}>
          Made cut {counts.made}
        </SegButton>
        <SegButton active={value === 'missed'} onClick={() => onChange('missed')}>
          Missed cut {counts.missed}
        </SegButton>
      </div>

      {/* Round selector — visual-only placeholder. Rounds are already visible
          in columns; a future enhancement will let users collapse to a single
          round view. */}
      <div className="inline-flex items-center gap-1 bg-surface-2 border border-hairline rounded-[10px] p-1">
        {[1, 2, 3, 4].map((round) => (
          <button
            key={round}
            type="button"
            disabled
            className={`px-3 py-1.5 text-sm rounded-[8px] tabular ${
              round === currentRound
                ? 'bg-surface-3 text-ink-primary'
                : 'text-ink-tertiary'
            }`}
          >
            R{round}
          </button>
        ))}
      </div>
    </div>
  );
}
