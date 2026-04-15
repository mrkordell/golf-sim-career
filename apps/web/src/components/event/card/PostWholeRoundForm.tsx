import { TotalOnlyInput } from './TotalOnlyInput';

type PostWholeRoundFormProps = {
  coursePar: number;
  roundNumber: number;
  submitting: boolean;
  onSubmit: (strokes: number) => void;
};

/**
 * Thin wrapper around the original total-only stepper so the legacy
 * whole-round path keeps working through the new live flow. Kept separate
 * from LiveRoundCard so the "post total" escape hatch isn't entangled with
 * the hole-by-hole mutation state machine.
 */
export function PostWholeRoundForm({
  coursePar,
  roundNumber,
  submitting,
  onSubmit,
}: PostWholeRoundFormProps) {
  return (
    <TotalOnlyInput
      coursePar={coursePar}
      roundNumber={roundNumber}
      submitting={submitting}
      onSubmit={onSubmit}
    />
  );
}
