import { formatToPar } from '../../lib/format';

type CutChipProps = {
  /** Null once the player is past the cut (made it) or cut hasn't been set. */
  cutlineScoreToPar: number | null;
  playerScoreToPar: number;
  playerStatus: 'active' | 'cut' | 'completed' | 'not_qualified';
  roundsCompleted: number;
};

/**
 * Renders "Made cut" in brand green once cut has been made, "+N to cut"
 * in amber when cut line exists and player is still chasing, or "CUT" in red.
 */
export function CutChip({
  cutlineScoreToPar,
  playerScoreToPar,
  playerStatus,
  roundsCompleted,
}: CutChipProps) {
  if (playerStatus === 'cut') {
    return (
      <span className="pill-base bg-signal-danger/15 text-signal-danger border border-signal-danger/30 tabular">
        Missed cut
      </span>
    );
  }

  if (cutlineScoreToPar !== null && roundsCompleted >= 2) {
    return (
      <span className="pill-base bg-brand-600/20 text-brand-400 border border-brand-500/40 tabular">
        Made cut
      </span>
    );
  }

  if (cutlineScoreToPar === null) {
    return (
      <span className="pill-base bg-surface-2 text-ink-tertiary border border-hairline tabular">
        Cut TBD
      </span>
    );
  }

  const delta = playerScoreToPar - cutlineScoreToPar;
  return (
    <span className="pill-base bg-cut-line/15 text-cut-line border border-cut-line/30 tabular">
      {formatToPar(delta)} to cut
    </span>
  );
}
