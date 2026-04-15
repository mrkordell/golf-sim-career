type FormSparklineProps = {
  /** Finish positions oldest-first. Lower = better, so we invert the y axis. */
  positions: number[];
};

/**
 * 24px SVG trendline of recent finish positions. Lower finish is "up"
 * visually — so we invert before plotting.
 */
export function FormSparkline({ positions }: FormSparklineProps) {
  if (positions.length === 0) {
    return <span className="text-ink-tertiary text-xs">No events yet</span>;
  }

  const width = 120;
  const height = 24;
  const inverted = positions.map((p) => -p);
  const min = Math.min(...inverted);
  const max = Math.max(...inverted);
  const span = max - min || 1;
  const denom = Math.max(positions.length - 1, 1);

  const coords = inverted.map((v, i) => {
    const x = (i / denom) * width;
    const y = height - ((v - min) / span) * height;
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
