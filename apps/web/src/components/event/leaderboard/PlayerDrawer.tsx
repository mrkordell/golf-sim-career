import * as Dialog from '@radix-ui/react-dialog';
import type { LeaderboardEntry } from '@golf-sim/shared';

import { ScoreValue } from '../../primitives/ScoreValue';
import { formatPosition, formatToPar } from '../../../lib/format';
import { RoundSparkline } from './RoundSparkline';

type PlayerDrawerProps = {
  entry: LeaderboardEntry | null;
  onClose: () => void;
};

export function PlayerDrawer({ entry, onClose }: PlayerDrawerProps) {
  const open = entry !== null;
  return (
    <Dialog.Root open={open} onOpenChange={(next) => (next ? null : onClose())}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-surface-0/60 data-[state=open]:animate-in data-[state=open]:fade-in motion-reduce:animate-none" />
        <Dialog.Content
          className="fixed right-0 top-0 bottom-0 z-50 w-[360px] max-w-full bg-surface-1 border-l border-hairline shadow-2xl p-6 overflow-y-auto focus:outline-none motion-safe:transition-transform motion-reduce:transition-opacity"
          aria-describedby={undefined}
        >
          {entry ? (
            <div className="flex flex-col gap-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Dialog.Title className="text-lg font-semibold text-ink-primary">
                    {entry.competitorName}
                  </Dialog.Title>
                  <p className="text-sm text-ink-tertiary tabular">
                    {formatPosition(entry.position)} · Thru R{entry.thruRound}
                  </p>
                </div>
                <Dialog.Close className="text-ink-tertiary hover:text-ink-primary focus-ring rounded p-1 text-xs uppercase tracking-wider">
                  Close
                </Dialog.Close>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-wider text-ink-tertiary">Total</p>
                <ScoreValue value={entry.totalScoreToPar} className="text-4xl font-semibold" />
                <p className="text-xs text-ink-tertiary tabular mt-1">
                  {entry.totalStrokes} strokes
                </p>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-wider text-ink-tertiary mb-2">
                  Rounds
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {entry.rounds.map((round, index) => (
                    <div
                      key={index}
                      className="rounded-[10px] bg-surface-2 border border-hairline p-3 flex flex-col items-center gap-1"
                    >
                      <span className="text-[10px] uppercase text-ink-tertiary tracking-wider">
                        R{index + 1}
                      </span>
                      <span className="font-mono tabular text-sm text-ink-primary">
                        {round === null ? '—' : formatToPar(round)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-wider text-ink-tertiary mb-2">
                  Trend
                </p>
                <RoundSparkline rounds={entry.rounds} />
              </div>
            </div>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
