type ProgressDotsProps = {
  current: number;
  total: number;
};

export function ProgressDots({ current, total }: ProgressDotsProps) {
  const steps = Array.from({ length: total }, (_, i) => i + 1);
  return (
    <div
      aria-live="polite"
      aria-label={`Step ${current} of ${total}`}
      className="flex items-center justify-center gap-2"
    >
      {steps.map((n) => {
        const active = n <= current;
        return (
          <span
            key={n}
            className={`inline-block h-2 w-2 rounded-full transition-colors ${
              active ? 'bg-brand-500' : 'bg-surface-3 border border-hairline'
            }`}
            aria-hidden
          />
        );
      })}
    </div>
  );
}
