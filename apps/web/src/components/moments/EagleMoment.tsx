import { useEffect, useState } from 'react';

type EagleMomentProps = {
  holeNumber: number;
  label: 'Eagle' | 'Albatross' | 'Condor';
  onExpire: () => void;
};

/**
 * Gold ribbon that slides across the top of the live card for 1.5s. Each
 * instance is self-contained; the layer stacks multiple if a second eagle
 * lands while the first is visible.
 */
export function EagleMoment({ holeNumber, label, onExpire }: EagleMomentProps) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const expireAt = window.setTimeout(() => {
      setLeaving(true);
      window.setTimeout(onExpire, 200);
    }, 1500);
    return () => window.clearTimeout(expireAt);
  }, [onExpire]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={[
        'pointer-events-none select-none overflow-hidden',
        'rounded-full border border-gold-500/50 bg-gold-500/25',
        'px-4 py-1.5 text-sm font-semibold text-gold-500',
        'shadow-[0_6px_30px_-8px_rgba(233,196,106,0.55)]',
        'transition-opacity duration-200 motion-reduce:animate-none',
        'animate-[punctuation-pop_220ms_ease-out_both]',
        leaving ? 'opacity-0' : 'opacity-100',
      ].join(' ')}
    >
      <span className="motion-reduce:hidden inline-block animate-[gold-ribbon-slide_1500ms_ease-in-out_both]">
        {label} on {holeNumber}
      </span>
      <span className="hidden motion-reduce:inline">
        {label} on {holeNumber}
      </span>
    </div>
  );
}
