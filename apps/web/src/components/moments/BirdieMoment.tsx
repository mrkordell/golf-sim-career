import { useEffect, useState } from 'react';

type BirdieMomentProps = {
  holeNumber: number;
  onExpire: () => void;
};

/**
 * Transient "Birdie." microtext. Self-contained fade; fires `onExpire` when
 * its TTL elapses so the layer can drop it. Non-dismissible, non-blocking.
 */
export function BirdieMoment({ holeNumber, onExpire }: BirdieMomentProps) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const fadeAt = window.setTimeout(() => setLeaving(true), 900);
    const expireAt = window.setTimeout(onExpire, 1200);
    return () => {
      window.clearTimeout(fadeAt);
      window.clearTimeout(expireAt);
    };
  }, [onExpire]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={[
        'pointer-events-none select-none',
        'rounded-full bg-brand-500/20 border border-brand-500/40',
        'px-3 py-1 text-sm font-semibold text-brand-400',
        'shadow-[0_4px_20px_-6px_rgba(47,179,122,0.4)]',
        'transition-opacity duration-300 motion-reduce:animate-none',
        'animate-[punctuation-pop_220ms_ease-out_both]',
        leaving ? 'opacity-0' : 'opacity-100',
      ].join(' ')}
    >
      Birdie. <span className="text-ink-tertiary font-normal">· H{holeNumber}</span>
    </div>
  );
}
