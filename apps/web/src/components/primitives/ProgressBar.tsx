type ProgressBarProps = {
  /** Player rank position, 1-indexed. */
  position: number;
  /** Total positions shown. */
  max?: number;
  /** Boundary between safe/bubble zones. */
  safeLine?: number;
  /** Boundary between bubble/danger zones. */
  bubbleLine?: number;
};

/**
 * Three zones (safe / bubble / danger) with a player marker.
 * 0..safeLine = green, safeLine..bubbleLine = amber, bubbleLine..max = red.
 */
export function ProgressBar({
  position,
  max = 200,
  safeLine = 125,
  bubbleLine = 150,
}: ProgressBarProps) {
  const clamped = Math.min(Math.max(position, 1), max);
  const markerPct = (clamped / max) * 100;
  const safePct = (safeLine / max) * 100;
  const bubblePct = ((bubbleLine - safeLine) / max) * 100;

  return (
    <div className="relative h-2 w-full rounded-full overflow-hidden bg-surface-3">
      <div
        className="absolute inset-y-0 left-0 bg-brand-500/60"
        style={{ width: `${safePct}%` }}
      />
      <div
        className="absolute inset-y-0 bg-cut-line/60"
        style={{ left: `${safePct}%`, width: `${bubblePct}%` }}
      />
      <div
        className="absolute inset-y-0 right-0 bg-signal-danger/60"
        style={{ left: `${safePct + bubblePct}%` }}
      />
      <div
        className="absolute -top-0.5 h-3 w-0.5 bg-ink-primary rounded-sm"
        style={{ left: `calc(${markerPct}% - 1px)` }}
        aria-label={`Position ${position} of ${max}`}
      />
    </div>
  );
}
