type HandicapSliderProps = {
  value: number;
  onChange: (n: number) => void;
};

function descriptorFor(value: number): string {
  if (value < 5) return 'Scratch — we\'ll put you on the money tour fast.';
  if (value < 10) return 'Low single digits — real contender.';
  if (value < 15) return 'Mid-handicap — cuts will be tight.';
  if (value < 25) return 'Bogey golfer — grinders welcome.';
  return 'Weekend warrior — every cut is a win.';
}

export function HandicapSlider({ value, onChange }: HandicapSliderProps) {
  const display = value.toFixed(1);
  const descriptor = descriptorFor(value);

  return (
    <div>
      <div className="flex items-end gap-6">
        <div className="flex-1">
          <input
            type="range"
            min={0}
            max={54}
            step={0.1}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="handicap-slider w-full"
            aria-valuenow={value}
            aria-valuemin={0}
            aria-valuemax={54}
            aria-valuetext={`${display}, ${descriptor}`}
            aria-label="Handicap index"
          />
          <div className="mt-2 flex justify-between text-[10px] uppercase tracking-[0.14em] text-ink-tertiary tabular">
            <span>0</span>
            <span>18</span>
            <span>36</span>
            <span>54</span>
          </div>
        </div>
        <span
          aria-hidden
          className="text-6xl font-mono tabular font-semibold text-ink-primary leading-none min-w-[5ch] text-right"
        >
          {display}
        </span>
      </div>
      <p className="mt-5 text-sm text-ink-secondary">{descriptor}</p>
    </div>
  );
}
