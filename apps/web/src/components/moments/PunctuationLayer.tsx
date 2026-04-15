import type { MomentData } from '../../lib/punctuation';
import { BirdieMoment } from './BirdieMoment';
import { EagleMoment } from './EagleMoment';
import { ProjectedCutMoment } from './ProjectedCutMoment';

type PunctuationLayerProps = {
  moments: MomentData[];
  onExpire: (id: string) => void;
};

/**
 * Stacks 0..N active punctuation moments in a corner that doesn't occlude
 * the hole-entry panel. Bottom-center on desktop, top-center on mobile. Each
 * moment owns its own fade; the layer just renders the list.
 *
 * Never steals focus — `aria-live="polite"` on each child and no autofocus.
 */
export function PunctuationLayer({ moments, onExpire }: PunctuationLayerProps) {
  if (moments.length === 0) return null;
  // Newest on top — render in reverse so the most recent visually sits above.
  const stack = [...moments].slice(-3);

  return (
    <div
      aria-label="Round highlights"
      className={[
        'pointer-events-none fixed z-40 flex flex-col items-center gap-2',
        'left-1/2 -translate-x-1/2',
        // Mobile: top-center; desktop: bottom-center.
        'top-14 md:top-auto md:bottom-6',
      ].join(' ')}
    >
      {stack.map((m) => (
        <div key={m.id} className="pointer-events-auto">
          {m.kind === 'birdie' ? (
            <BirdieMoment
              holeNumber={m.holeNumber}
              onExpire={() => onExpire(m.id)}
            />
          ) : null}
          {m.kind === 'eagle' ? (
            <EagleMoment
              holeNumber={m.holeNumber}
              label={m.label}
              onExpire={() => onExpire(m.id)}
            />
          ) : null}
          {m.kind === 'projected-cut' ? (
            <ProjectedCutMoment
              eventId={m.eventId}
              roundNumber={m.roundNumber}
              onExpire={() => onExpire(m.id)}
            />
          ) : null}
        </div>
      ))}
    </div>
  );
}
