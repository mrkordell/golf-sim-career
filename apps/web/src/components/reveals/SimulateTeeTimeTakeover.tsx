import * as Dialog from '@radix-ui/react-dialog';
import { useEffect, useMemo, useState } from 'react';

import type { EventDetail } from '@golf-sim/shared';

import { useAdvanceRoundClock } from '../../hooks/useAdvanceRoundClock';
import { useTickerAnimation } from '../../hooks/useTickerAnimation';
import { formatToPar } from '../../lib/format';
import { Button } from '../primitives/Button';
import { EventStreamChips } from './EventStreamChips';
import { LeaderboardMini } from './LeaderboardMini';
import { WallClockScrubber } from './WallClockScrubber';

type Props = {
  event: EventDetail;
  roundNumber: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function resolveTargetWallClock(event: EventDetail, roundNumber: number): Date {
  const schedule = event.player.schedule.find(
    (s) => s.roundNumber === roundNumber,
  );
  const slot = schedule?.teeTimeSlot ?? '07:00';
  const [hh, mm] = slot.split(':').map(Number);
  const playerMinutes = hh * 60 + mm;
  const firstTeeMinutes = 7 * 60;
  const offsetMs = (playerMinutes - firstTeeMinutes) * 60_000;
  // Under new semantics: startedAt == first-tee wall clock. Player tees off
  // at startedAt + offset. If no startedAt, treat now as first-tee.
  const base = event.currentRoundStartedAt
    ? new Date(event.currentRoundStartedAt)
    : new Date();
  return new Date(base.getTime() + offsetMs);
}

export function SimulateTeeTimeTakeover({
  event,
  roundNumber,
  open,
  onOpenChange,
}: Props) {
  const reducedMotion = prefersReducedMotion();
  const targetWallClock = useMemo(
    () => resolveTargetWallClock(event, roundNumber),
    [event, roundNumber],
  );
  const holePars = event.currentRoundHolePars ?? Array(18).fill(4);

  const advance = useAdvanceRoundClock(event.event.id);
  const [committed, setCommitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { state, pause, resume, skipToEnd } = useTickerAnimation({
    event,
    targetWallClock,
    holePars,
    reducedMotion,
  });

  // On completion of the ticker, commit once.
  useEffect(() => {
    if (!open) return;
    if (!state.isComplete) return;
    if (committed) return;
    setCommitted(true);
    advance
      .mutateAsync({
        roundNumber,
        toWallClock: targetWallClock.toISOString(),
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Unable to advance.');
        setCommitted(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.isComplete, open]);

  const human = state.leaderboard.find((l) => l.isHuman);
  const leader = state.leaderboard[0];
  const summary =
    human && leader
      ? `Field advanced to ${targetWallClock.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}. ${leader.competitorName} leads at ${formatToPar(leader.totalScoreToPar)}. You're ${human.position === 1 ? 'in front' : `T${human.position}`} · ${formatToPar(human.totalScoreToPar)}.`
      : null;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-surface-0/90 backdrop-blur-sm" />
        <Dialog.Content
          className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 focus:outline-none"
          aria-describedby={undefined}
        >
          <div className="relative flex flex-col gap-6 w-full max-w-2xl h-full md:h-[70vh] md:max-h-[720px] card-surface p-6 md:p-8 overflow-hidden">
            <Dialog.Title className="sr-only">
              Simulate to tee time
            </Dialog.Title>

            {/* Top-right controls */}
            <div className="absolute top-4 right-4 flex gap-2">
              {!state.isComplete && !reducedMotion && (
                <>
                  {state.isPaused ? (
                    <Button variant="secondary" onClick={resume}>
                      Resume
                    </Button>
                  ) : (
                    <Button variant="secondary" onClick={pause}>
                      Pause
                    </Button>
                  )}
                  <Button variant="ghost" onClick={skipToEnd}>
                    Skip
                  </Button>
                </>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <p className="text-[11px] uppercase tracking-[0.22em] text-ink-tertiary">
                Simulating to your tee time
              </p>
              <h2 className="text-2xl font-semibold text-ink-primary">
                Round {roundNumber} · {targetWallClock.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
              </h2>
            </div>

            <WallClockScrubber
              startWallClock={new Date()}
              targetWallClock={targetWallClock}
              virtualWallClock={state.virtualWallClock}
              progress={state.progress}
            />

            <div className="flex-1 min-h-0 overflow-hidden flex flex-col gap-3">
              <p className="text-[11px] uppercase tracking-[0.18em] text-ink-tertiary">
                Leaderboard · Top 10
              </p>
              <div className="flex-1 overflow-y-auto pr-1">
                <LeaderboardMini leaderboard={state.leaderboard} />
              </div>
            </div>

            {state.isComplete && (
              <div className="flex flex-col gap-3 border-t border-hairline pt-4">
                {summary && (
                  <p className="text-sm text-ink-secondary">{summary}</p>
                )}
                {error ? (
                  <p className="text-sm text-signal-danger">{error}</p>
                ) : null}
                <div className="flex gap-2 justify-end">
                  <Button
                    onClick={() => onOpenChange(false)}
                    disabled={advance.isPending || (!committed && !error)}
                  >
                    {advance.isPending ? 'Syncing…' : `Start Round ${roundNumber}`}
                  </Button>
                </div>
              </div>
            )}

            {!reducedMotion && <EventStreamChips chips={state.visibleChips} />}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
