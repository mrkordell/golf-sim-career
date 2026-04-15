import { useEffect, useRef } from 'react';

type StrokesStepperProps = {
  value: number;
  onChange: (next: number) => void;
  holeNumber: number;
  disabled?: boolean;
  onSubmit?: () => void;
};

const MIN = 1;
const MAX = 15;

function clamp(n: number) {
  return Math.max(MIN, Math.min(MAX, n));
}

function StepButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="focus-ring flex items-center justify-center size-16 rounded-[12px] bg-surface-2 border border-hairline text-ink-primary text-2xl hover:bg-surface-3 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {children}
    </button>
  );
}

export function StrokesStepper({
  value,
  onChange,
  holeNumber,
  disabled,
  onSubmit,
}: StrokesStepperProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, [holeNumber]);

  return (
    <div className="flex items-center justify-center gap-4">
      <StepButton
        label="Decrement strokes"
        onClick={() => onChange(clamp(value - 1))}
        disabled={disabled}
      >
        −
      </StepButton>
      <input
        ref={inputRef}
        type="number"
        inputMode="numeric"
        min={MIN}
        max={MAX}
        value={value}
        disabled={disabled}
        aria-label={`Strokes for hole ${holeNumber}`}
        onChange={(e) => onChange(clamp(Number(e.target.value) || MIN))}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && onSubmit) {
            e.preventDefault();
            onSubmit();
          }
        }}
        className="h-16 w-32 bg-surface-2 border border-hairline rounded-[12px] px-4 text-center text-6xl font-mono tabular-nums text-ink-primary focus-ring"
      />
      <StepButton
        label="Increment strokes"
        onClick={() => onChange(clamp(value + 1))}
        disabled={disabled}
      >
        +
      </StepButton>
    </div>
  );
}
