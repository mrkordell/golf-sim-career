/**
 * Small pulsing dot used to flag the live-round column. The pulse is gated
 * by motion-reduce so users with reduced-motion preferences see a static dot.
 */
export function LiveIndicator({ label = 'round in progress' }: { label?: string }) {
  return (
    <span
      className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.14em] text-brand-400"
      aria-label={label}
    >
      <span className="size-1.5 rounded-full bg-brand-500 animate-pulse motion-reduce:animate-none" />
      Live
    </span>
  );
}
