import { useState } from 'react';

import { HoleByHoleGrid } from './HoleByHoleGrid';
import { TotalOnlyInput } from './TotalOnlyInput';

type Mode = 'total' | 'hole';

type ManualRoundFormProps = {
  coursePar: number;
  roundNumber: number;
  disabled?: boolean;
  submitting?: boolean;
  onSubmit: (strokes: number) => void;
};

function ModeButton({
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
        active ? 'bg-brand-500 text-surface-0 font-semibold' : 'text-ink-secondary'
      }`}
    >
      {children}
    </button>
  );
}

export function ManualRoundForm({
  coursePar,
  roundNumber,
  disabled,
  submitting,
  onSubmit,
}: ManualRoundFormProps) {
  const [mode, setMode] = useState<Mode>('total');

  return (
    <div className="flex flex-col gap-5">
      <div className="inline-flex self-start items-center gap-1 bg-surface-2 border border-hairline rounded-[10px] p-1">
        <ModeButton active={mode === 'total'} onClick={() => setMode('total')}>
          Total Only
        </ModeButton>
        <ModeButton active={mode === 'hole'} onClick={() => setMode('hole')}>
          Hole-by-Hole
        </ModeButton>
      </div>

      {mode === 'total' ? (
        <TotalOnlyInput
          coursePar={coursePar}
          roundNumber={roundNumber}
          disabled={disabled}
          submitting={submitting}
          onSubmit={onSubmit}
        />
      ) : (
        <HoleByHoleGrid
          coursePar={coursePar}
          roundNumber={roundNumber}
          disabled={disabled}
          submitting={submitting}
          onSubmit={onSubmit}
        />
      )}
    </div>
  );
}
