import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

import { markProjectedCutSeen } from '../../lib/punctuation';

type ProjectedCutMomentProps = {
  eventId: string;
  roundNumber: number;
  onExpire: () => void;
};

/**
 * "On pace to play the weekend." banner — slides in, holds 3s, slides out.
 * Dismissible. Marks the seen flag on first render so a reload doesn't
 * re-fire it even if the component unmounts early.
 */
export function ProjectedCutMoment({
  eventId,
  roundNumber,
  onExpire,
}: ProjectedCutMomentProps) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    markProjectedCutSeen(eventId, roundNumber);
    const leaveAt = window.setTimeout(() => setLeaving(true), 3220);
    const expireAt = window.setTimeout(onExpire, 3440);
    return () => {
      window.clearTimeout(leaveAt);
      window.clearTimeout(expireAt);
    };
  }, [eventId, roundNumber, onExpire]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={[
        'flex items-center gap-3 pointer-events-auto',
        'rounded-[10px] border border-brand-500/40 bg-brand-500/15 backdrop-blur',
        'px-4 py-2 text-sm text-brand-400 font-medium',
        'shadow-[0_8px_40px_-12px_rgba(47,179,122,0.5)]',
        'transition-all duration-[220ms] motion-reduce:transition-none',
        leaving ? 'opacity-0 translate-y-1' : 'opacity-100 translate-y-0',
      ].join(' ')}
    >
      <span aria-hidden>🏌</span>
      <span>On pace to play the weekend.</span>
      <button
        type="button"
        aria-label="Dismiss"
        onClick={() => {
          setLeaving(true);
          window.setTimeout(onExpire, 220);
        }}
        className="focus-ring p-1 rounded-md text-brand-400/70 hover:text-brand-400 transition-colors"
      >
        <X className="size-3.5" aria-hidden />
      </button>
    </div>
  );
}
