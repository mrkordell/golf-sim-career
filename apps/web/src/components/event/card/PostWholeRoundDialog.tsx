import * as Dialog from '@radix-ui/react-dialog';
import { useState } from 'react';

import { useSubmitRound } from '../../../hooks/useSubmitRound';
import { PostWholeRoundForm } from './PostWholeRoundForm';

type PostWholeRoundDialogProps = {
  eventId: string;
  coursePar: number;
  roundNumber: number;
  onPosted: (strokes: number) => void;
};

export function PostWholeRoundDialog({
  eventId,
  coursePar,
  roundNumber,
  onPosted,
}: PostWholeRoundDialogProps) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submitRound = useSubmitRound(eventId);

  async function handleSubmit(strokes: number) {
    setError(null);
    try {
      await submitRound.mutateAsync(strokes);
      setOpen(false);
      onPosted(strokes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed.');
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          className="focus-ring text-sm text-ink-tertiary hover:text-ink-secondary underline underline-offset-4 decoration-dotted"
        >
          I already played the round — post total
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/60" />
        <Dialog.Content className="fixed z-50 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(92vw,480px)] card-surface p-6 flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <Dialog.Title className="text-xl font-semibold text-ink-primary">
              Post total for Round {roundNumber}
            </Dialog.Title>
            <Dialog.Description className="text-sm text-ink-tertiary">
              Skip the hole-by-hole entry and submit the full round score.
            </Dialog.Description>
          </div>

          {error ? (
            <div className="rounded-[10px] border border-over-par/40 bg-over-par/10 text-over-par px-3 py-2 text-sm">
              {error}
            </div>
          ) : null}

          <PostWholeRoundForm
            coursePar={coursePar}
            roundNumber={roundNumber}
            submitting={submitRound.isPending}
            onSubmit={(strokes) => void handleSubmit(strokes)}
          />

          <Dialog.Close asChild>
            <button
              type="button"
              className="focus-ring text-sm text-ink-tertiary hover:text-ink-secondary self-end"
            >
              Cancel
            </button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
