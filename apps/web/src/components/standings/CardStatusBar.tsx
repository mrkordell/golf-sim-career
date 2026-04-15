type CardStatusBarProps = {
  /** Player's current standing position (1-indexed). */
  position: number;
  /** Last position considered "safe" (keeps card outright). */
  safeLine?: number;
  /** Last position considered "conditional". Positions past this are relegated. */
  bubbleLine?: number;
  /** Total positions to render on the bar. */
  max?: number;
};

/**
 * Three-zone card-status bar. Wider than the dashboard ProgressBar primitive
 * and has a labelled player tick. Zones are: safe (1..safeLine),
 * conditional (safeLine+1..bubbleLine), relegation (bubbleLine+1..max).
 */
export function CardStatusBar({
  position,
  safeLine = 125,
  bubbleLine = 150,
  max = 200,
}: CardStatusBarProps) {
  const clamped = Math.min(Math.max(position, 1), max);
  const markerPct = (clamped / max) * 100;
  const safePct = (safeLine / max) * 100;
  const bubblePct = ((bubbleLine - safeLine) / max) * 100;

  const zone: 'safe' | 'conditional' | 'relegation' =
    position <= safeLine
      ? 'safe'
      : position <= bubbleLine
        ? 'conditional'
        : 'relegation';

  const zoneText: Record<typeof zone, string> = {
    safe: `inside the safe zone of 1-${safeLine}`,
    conditional: `in the conditional-status zone of ${safeLine + 1}-${bubbleLine}`,
    relegation: `inside the relegation zone (${bubbleLine + 1}+)`,
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-ink-tertiary mb-2">
        <span>Safe · 1-{safeLine}</span>
        <span>Conditional · {safeLine + 1}-{bubbleLine}</span>
        <span>Relegation · {bubbleLine + 1}+</span>
      </div>
      <div className="relative h-4 w-full rounded-md overflow-visible">
        <div className="absolute inset-0 rounded-md overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 bg-brand-500/20"
            style={{ width: `${safePct}%` }}
          />
          <div
            className="absolute inset-y-0 bg-cut-line/25"
            style={{ left: `${safePct}%`, width: `${bubblePct}%` }}
          />
          <div
            className="absolute inset-y-0 right-0 bg-danger/25"
            style={{ left: `${safePct + bubblePct}%` }}
          />
        </div>
        {/* Player marker: 2px tick + label chip above. */}
        <div
          className="absolute -top-6"
          style={{ left: `calc(${markerPct}% - 1px)` }}
        >
          <span className="chip-base tabular text-[10px] -translate-x-1/2 inline-block whitespace-nowrap">
            You · {position}
          </span>
        </div>
        <div
          aria-hidden
          className="absolute top-0 bottom-0 w-[2px] bg-ink-primary rounded-sm"
          style={{ left: `calc(${markerPct}% - 1px)` }}
        />
      </div>
      <span className="sr-only">
        Position {position} of {max}, {zoneText[zone]}.
      </span>
    </div>
  );
}
