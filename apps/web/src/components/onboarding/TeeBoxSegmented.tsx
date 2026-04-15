import type { TeeBoxPreference } from '@golf-sim/shared';

type TeeBoxSegmentedProps = {
  value: TeeBoxPreference;
  onChange: (v: TeeBoxPreference) => void;
};

const OPTIONS: { value: TeeBoxPreference; label: string }[] = [
  { value: 'tips', label: 'Tips' },
  { value: 'championship', label: 'Championship' },
  { value: 'member', label: 'Member' },
  { value: 'forward', label: 'Forward' },
];

export function TeeBoxSegmented({ value, onChange }: TeeBoxSegmentedProps) {
  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    const currentIdx = OPTIONS.findIndex((o) => o.value === value);
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      onChange(OPTIONS[(currentIdx + 1) % OPTIONS.length].value);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      onChange(OPTIONS[(currentIdx - 1 + OPTIONS.length) % OPTIONS.length].value);
    }
  }

  return (
    <div
      role="radiogroup"
      aria-label="Preferred tee box"
      onKeyDown={handleKeyDown}
      className="inline-flex rounded-[10px] border border-hairline bg-surface-2 p-1"
    >
      {OPTIONS.map((opt) => {
        const selected = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(opt.value)}
            className={`focus-ring px-3.5 py-2 text-xs font-medium rounded-[8px] transition-colors ${
              selected
                ? 'bg-brand-500 text-surface-0'
                : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
