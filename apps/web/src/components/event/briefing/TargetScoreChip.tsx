import { Chip } from '../../primitives/Chip';
import { formatToPar } from '../../../lib/format';

type TargetScoreChipProps = {
  scoringAverageMean: number | null | undefined;
  conditionsModifier: number;
  coursePar: number | null | undefined;
};

/**
 * Displays the player's expected round score given their scoring mean plus
 * the round's conditions modifier. Falls back to a dash if any input is
 * missing — we'd rather render quietly than throw in a hero card.
 */
export function TargetScoreChip({
  scoringAverageMean,
  conditionsModifier,
  coursePar,
}: TargetScoreChipProps) {
  if (
    scoringAverageMean === null ||
    scoringAverageMean === undefined ||
    coursePar === null ||
    coursePar === undefined
  ) {
    return <Chip>Target: —</Chip>;
  }

  const target = Math.round(scoringAverageMean + conditionsModifier);
  const toPar = target - coursePar;

  return (
    <Chip>
      <span className="text-ink-secondary">Target:</span>{' '}
      <span className="text-ink-primary font-semibold tabular-nums">{target}</span>{' '}
      <span className="text-ink-tertiary tabular-nums">({formatToPar(toPar)})</span>
    </Chip>
  );
}
