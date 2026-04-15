import { useMemo, useRef, useState } from 'react';

import { Button } from '../../primitives/Button';
import { formatToPar } from '../../../lib/format';

type HoleByHoleGridProps = {
  coursePar: number;
  roundNumber: number;
  disabled?: boolean;
  submitting?: boolean;
  onSubmit: (strokes: number) => void;
};

/**
 * 18-cell hole entry grid. Per-hole pars aren't part of the event payload yet
 * (only the total course par is exposed), so each cell shows "Par —" and we
 * sum the total for the submission.
 */
export function HoleByHoleGrid({
  coursePar,
  roundNumber,
  disabled = false,
  submitting = false,
  onSubmit,
}: HoleByHoleGridProps) {
  const [scores, setScores] = useState<Array<number | ''>>(() => Array(18).fill(''));
  const cellsRef = useRef<Array<HTMLInputElement | null>>([]);

  const total = useMemo(
    () => scores.reduce<number>((sum, value) => sum + (typeof value === 'number' ? value : 0), 0),
    [scores],
  );

  function updateHole(index: number, raw: string) {
    const parsed = raw === '' ? '' : Math.max(1, Math.min(15, Number(raw) || 0));
    setScores((prev) => {
      const next = [...prev];
      next[index] = parsed;
      return next;
    });
    if (raw !== '' && index < 17) {
      cellsRef.current[index + 1]?.focus();
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-6 gap-2">
        {Array.from({ length: 18 }, (_, index) => (
          <label key={index} className="flex flex-col gap-1 text-center">
            <span className="text-[10px] uppercase tracking-wider text-ink-tertiary">
              H{index + 1}
            </span>
            <span className="text-[10px] text-ink-tertiary">Par —</span>
            <input
              ref={(el) => {
                cellsRef.current[index] = el;
              }}
              type="number"
              inputMode="numeric"
              min={1}
              max={15}
              value={scores[index]}
              onChange={(e) => updateHole(index, e.target.value)}
              disabled={disabled}
              className="w-full bg-surface-2 border border-hairline rounded-[8px] px-2 py-2 text-center font-mono tabular text-ink-primary focus-ring"
            />
          </label>
        ))}
      </div>

      <div className="flex items-center justify-between px-1">
        <span className="text-sm text-ink-tertiary">
          Total: <span className="font-mono tabular text-ink-primary">{total}</span>
        </span>
        <span className="text-sm text-brand-500 font-mono tabular">
          {total > 0 ? formatToPar(total - coursePar) : '—'}
        </span>
      </div>

      <Button
        onClick={() => onSubmit(total)}
        disabled={disabled || submitting || total < 45}
        className="w-full h-12 text-base"
      >
        {submitting ? 'Posting…' : `Post Round ${roundNumber}`}
      </Button>
    </div>
  );
}
