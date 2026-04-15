type Props = {
  startWallClock: Date;
  targetWallClock: Date;
  virtualWallClock: Date;
  progress: number; // 0..1
};

function formatLocal(d: Date): string {
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function formatRemaining(ms: number): string {
  if (ms <= 0) return 'now';
  const minutes = Math.round(ms / 60_000);
  if (minutes < 60) return `${minutes}m remaining`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m remaining`;
}

export function WallClockScrubber({
  startWallClock,
  targetWallClock,
  virtualWallClock,
  progress,
}: Props) {
  const remainingMs = targetWallClock.getTime() - virtualWallClock.getTime();
  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-ink-tertiary mb-2">
        <span>{formatLocal(startWallClock)}</span>
        <span className="text-ink-primary tabular">{formatLocal(virtualWallClock)}</span>
        <span>{formatLocal(targetWallClock)}</span>
      </div>
      <div className="relative h-1.5 rounded-full bg-surface-2 overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 bg-brand-500 motion-safe:transition-[width] motion-safe:duration-500 ease-out"
          style={{ width: `${Math.max(4, Math.round(progress * 100))}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-ink-secondary tabular">
        {formatRemaining(remainingMs)}
      </p>
    </div>
  );
}
