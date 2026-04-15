import { formatToPar, toParTone } from '../../lib/format';

type ScoreValueProps = {
  value: number | null;
  className?: string;
};

const toneClass: Record<ReturnType<typeof toParTone>, string> = {
  under: 'text-under-par',
  over: 'text-over-par',
  even: 'text-ink-secondary',
  none: 'text-ink-tertiary',
};

export function ScoreValue({ value, className = '' }: ScoreValueProps) {
  const tone = toParTone(value);
  return (
    <span className={`font-mono tabular ${toneClass[tone]} ${className}`}>
      {formatToPar(value)}
    </span>
  );
}
