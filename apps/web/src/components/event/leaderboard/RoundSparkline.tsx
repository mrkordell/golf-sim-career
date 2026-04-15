type RoundSparklineProps = {
  rounds: Array<number | null>;
};

/**
 * 24px SVG trendline of round-by-round to-par. Null rounds are skipped so the
 * line only connects what's actually been posted.
 */
export function RoundSparkline({ rounds }: RoundSparklineProps) {
  const points = rounds
    .map((value, index) => ({ value, index }))
    .filter((p): p is { value: number; index: number } => p.value !== null);

  if (points.length === 0) {
    return <span className="text-ink-tertiary text-xs">No rounds yet</span>;
  }

  const width = 120;
  const height = 24;
  const values = points.map((p) => p.value);
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 0);
  const span = max - min || 1;

  const coords = points.map((p) => {
    const x = (p.index / 3) * width;
    const y = height - ((p.value - min) / span) * height;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden>
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords.join(' ')}
        className="text-brand-400"
      />
    </svg>
  );
}
