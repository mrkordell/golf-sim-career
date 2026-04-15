import * as Dialog from '@radix-ui/react-dialog';
import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';

import type { EventDetail } from '@golf-sim/shared';

import { Button } from '../primitives/Button';
import { formatToPar } from '../../lib/format';
import { markSeen } from '../../lib/seenFlags';

type CutRevealTakeoverProps = {
  event: EventDetail;
};

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Three-beat cut reveal. Dismissing writes the `cutSeenAt` flag so the
 * takeover never fires twice for the same event.
 */
export function CutRevealTakeover({ event }: CutRevealTakeoverProps) {
  const navigate = useNavigate();
  const reducedMotion = prefersReducedMotion();
  const [beat, setBeat] = useState(reducedMotion ? 3 : 0);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    if (reducedMotion) return;
    const timers = [
      setTimeout(() => setBeat(1), 1500),
      setTimeout(() => setBeat(2), 3000),
      setTimeout(() => setBeat(3), 4500),
    ];
    return () => timers.forEach(clearTimeout);
  }, [reducedMotion]);

  const { event: e, player, cutlineScoreToPar, leaderboard } = event;
  const human = leaderboard.find((l) => l.isHuman);
  const through36 = human
    ? (human.rounds[0] ?? 0) + (human.rounds[1] ?? 0) - 144
    : player.totalScoreToPar;
  const made = player.status !== 'cut';
  const missedBy =
    !made && cutlineScoreToPar !== null ? player.totalScoreToPar - cutlineScoreToPar : null;

  function dismiss(destination: 'leaderboard' | 'next' | 'home') {
    markSeen('cutSeenAt', e.id);
    setOpen(false);
    if (destination === 'leaderboard') {
      void navigate({
        to: '/events/$eventId/leaderboard',
        params: { eventId: e.id },
      });
    } else if (destination === 'home') {
      void navigate({ to: '/' });
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-surface-0/95 backdrop-blur-sm" />
        <Dialog.Content
          className="fixed inset-0 z-50 flex items-center justify-center px-6 focus:outline-none"
          aria-describedby={undefined}
        >
          <Dialog.Title className="sr-only">Cut line reveal</Dialog.Title>
          <div className="flex flex-col items-center gap-6 text-center max-w-[540px]">
            <p
              className={`text-[11px] uppercase tracking-[0.22em] text-ink-tertiary transition-opacity duration-500 ${beat >= 0 ? 'opacity-100' : 'opacity-0'}`}
            >
              Cut line
            </p>
            <p
              className={`text-5xl md:text-7xl font-semibold text-ink-primary tabular transition-opacity duration-500 ${beat >= 0 ? 'opacity-100' : 'opacity-0'}`}
            >
              {cutlineScoreToPar !== null ? formatToPar(cutlineScoreToPar) : '—'}
            </p>
            <p
              className={`text-lg text-ink-secondary transition-opacity duration-500 ${beat >= 1 ? 'opacity-100' : 'opacity-0'}`}
            >
              You finished <span className="tabular">{formatToPar(through36)}</span> through 36.
            </p>
            <p
              className={`text-3xl md:text-4xl font-semibold transition-opacity duration-500 ${
                beat >= 2 ? 'opacity-100' : 'opacity-0'
              } ${made ? 'text-brand-400' : 'text-signal-danger'}`}
            >
              {made
                ? 'You made the cut.'
                : missedBy !== null
                  ? `You missed by ${missedBy}.`
                  : 'You missed the cut.'}
            </p>
            <div
              className={`flex flex-wrap justify-center gap-3 pt-4 transition-opacity duration-500 ${beat >= 3 ? 'opacity-100' : 'opacity-0'}`}
            >
              {made ? (
                <Button onClick={() => dismiss('leaderboard')}>See the weekend</Button>
              ) : (
                <>
                  <Button onClick={() => dismiss('home')}>Skip to next event</Button>
                  <Button variant="secondary" onClick={() => dismiss('leaderboard')}>
                    Watch the weekend
                  </Button>
                </>
              )}
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
