import { useState } from 'react';

import { Button } from '../../primitives/Button';
import { formatToPar } from '../../../lib/format';

type TotalOnlyInputProps = {
  coursePar: number;
  roundNumber: number;
  initial?: number;
  disabled?: boolean;
  submitting?: boolean;
  onSubmit: (strokes: number) => void;
};

const MIN = 45;
const MAX = 140;

export function TotalOnlyInput({
  coursePar,
  roundNumber,
  initial = 72,
  disabled = false,
  submitting = false,
  onSubmit,
}: TotalOnlyInputProps) {
  const [strokes, setStrokes] = useState<number>(initial);

  function clamp(next: number) {
    return Math.min(MAX, Math.max(MIN, next));
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-center gap-4">
        <Button
          variant="secondary"
          onClick={() => setStrokes((prev) => clamp(prev - 1))}
          disabled={disabled}
          aria-label="Decrement strokes"
        >
          −
        </Button>
        <input
          type="number"
          min={MIN}
          max={MAX}
          value={strokes}
          onChange={(e) => setStrokes(clamp(Number(e.target.value) || MIN))}
          disabled={disabled}
          className="w-40 bg-surface-2 border border-hairline rounded-[12px] px-4 py-3 text-center text-6xl font-mono tabular text-ink-primary focus-ring"
        />
        <Button
          variant="secondary"
          onClick={() => setStrokes((prev) => clamp(prev + 1))}
          disabled={disabled}
          aria-label="Increment strokes"
        >
          +
        </Button>
      </div>

      <p className="text-center text-brand-500 font-mono tabular">
        That&apos;s {formatToPar(strokes - coursePar)}
      </p>

      <Button
        onClick={() => onSubmit(strokes)}
        disabled={disabled || submitting}
        className="w-full h-12 text-base"
      >
        {submitting ? 'Posting…' : `Post Round ${roundNumber}`}
      </Button>
    </div>
  );
}
