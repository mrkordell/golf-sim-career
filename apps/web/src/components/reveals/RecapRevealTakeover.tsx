import * as Dialog from '@radix-ui/react-dialog';
import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';

import type { EventDetail, EventResultEntry } from '@golf-sim/shared';

import { Button } from '../primitives/Button';
import { formatMoney, formatToPar } from '../../lib/format';
import { markSeen } from '../../lib/seenFlags';

type RecapRevealTakeoverProps = {
  event: EventDetail;
  result: EventResultEntry | null;
};

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Digit-by-digit reveal over ~900ms. Accepts the target text and returns
 * the currently visible substring, inserting a blinking ellipsis during the
 * hold so the reveal has anticipation.
 */
function useTypedReveal(target: string, enabled: boolean): string {
  const [idx, setIdx] = useState(enabled ? 0 : target.length);
  useEffect(() => {
    if (!enabled) {
      setIdx(target.length);
      return;
    }
    setIdx(0);
    const step = Math.max(60, 900 / Math.max(1, target.length));
    const id = setInterval(() => {
      setIdx((i) => {
        if (i >= target.length) {
          clearInterval(id);
          return i;
        }
        return i + 1;
      });
    }, step);
    return () => clearInterval(id);
  }, [target, enabled]);
  return target.slice(0, idx);
}

export function RecapRevealTakeover({ event, result }: RecapRevealTakeoverProps) {
  const navigate = useNavigate();
  const reducedMotion = prefersReducedMotion();
  const [beat, setBeat] = useState(reducedMotion ? 3 : 0);
  const [open, setOpen] = useState(true);

  const { event: e, player, leaderboard } = event;
  const human = leaderboard.find((l) => l.isHuman);
  const finishPosition = result?.playerFinishPosition ?? human?.position ?? null;
  const positionText = finishPosition !== null ? String(finishPosition) : '—';
  const isWin = finishPosition === 1;

  // Hold position longer if it's a win.
  const positionBeatDelay = isWin ? 2600 : 1600;

  useEffect(() => {
    if (reducedMotion) return;
    const timers = [
      setTimeout(() => setBeat(1), 800),
      setTimeout(() => setBeat(2), positionBeatDelay + 600),
      setTimeout(() => setBeat(3), positionBeatDelay + 2100),
    ];
    return () => timers.forEach(clearTimeout);
  }, [reducedMotion, positionBeatDelay]);

  const positionReveal = useTypedReveal(positionText, !reducedMotion && beat >= 1);

  function dismiss(viewFullRecap: boolean) {
    markSeen('recapSeenAt', e.id);
    setOpen(false);
    if (viewFullRecap) {
      void navigate({ to: '/events/$eventId/recap', params: { eventId: e.id } });
    } else {
      void navigate({ to: '/' });
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay
          className={`fixed inset-0 z-50 bg-surface-0/95 backdrop-blur-sm ${isWin ? 'bg-gradient-to-br from-gold-500/15 via-surface-0/95 to-surface-0/95' : ''}`}
        />
        <Dialog.Content
          className="fixed inset-0 z-50 flex items-center justify-center px-6 focus:outline-none"
          aria-describedby={undefined}
        >
          <Dialog.Title className="sr-only">Final result</Dialog.Title>
          <div className="flex flex-col items-center gap-6 text-center max-w-[540px]">
            <p className="text-[11px] uppercase tracking-[0.22em] text-ink-tertiary">
              Final · {e.name}
            </p>
            <div
              className={`flex items-baseline gap-3 transition-opacity duration-500 ${beat >= 1 ? 'opacity-100' : 'opacity-0'}`}
            >
              <span className="text-2xl text-ink-tertiary">T...</span>
              <span
                className={`text-7xl md:text-9xl font-semibold tabular ${isWin ? 'text-gold-500' : 'text-ink-primary'}`}
              >
                {reducedMotion ? positionText : positionReveal || '\u00A0'}
              </span>
            </div>
            <p
              className={`text-lg text-ink-secondary tabular transition-opacity duration-500 ${beat >= 2 ? 'opacity-100' : 'opacity-0'}`}
            >
              {formatToPar(result?.playerScoreToPar ?? player.totalScoreToPar)}
              {' · '}
              {formatMoney(result?.playerEarnings ?? 0)}
              {' · '}
              {(result?.playerPoints ?? 0).toLocaleString()} FedEx pts
            </p>
            <div
              className={`flex flex-wrap justify-center gap-3 pt-4 transition-opacity duration-500 ${beat >= 3 ? 'opacity-100' : 'opacity-0'}`}
            >
              <Button onClick={() => dismiss(true)}>View full recap</Button>
              <Button variant="secondary" onClick={() => dismiss(false)}>
                Continue
              </Button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
