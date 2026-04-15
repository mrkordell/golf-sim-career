import type { ScoreChipEvent } from '../../hooks/useTickerAnimation';
import { ScoreChip } from './ScoreChip';

type Props = {
  chips: ScoreChipEvent[];
};

/**
 * Fixed stack — chips enter bottom-right, float up via the `chip-float`
 * keyframe defined in base.css. Visually capped at 3; the hook queues older
 * ones out.
 */
export function EventStreamChips({ chips }: Props) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none absolute right-5 bottom-24 flex flex-col items-end gap-2"
    >
      {chips.map((chip) => (
        <ScoreChip key={chip.id} chip={chip} />
      ))}
    </div>
  );
}
