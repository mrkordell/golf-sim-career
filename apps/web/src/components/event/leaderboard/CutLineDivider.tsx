import { formatToPar } from '../../../lib/format';

type CutLineDividerProps = {
  cutlineScoreToPar: number;
  colSpan: number;
};

/**
 * The signature moment of the leaderboard — a dashed gold line with a
 * floating chip that tells you exactly where the cut lands.
 */
export function CutLineDivider({ cutlineScoreToPar, colSpan }: CutLineDividerProps) {
  return (
    <tr aria-hidden className="relative">
      <td colSpan={colSpan} className="p-0">
        <div className="relative border-t border-dashed border-cut-line my-0">
          <span className="absolute -top-3 right-4 pill-base bg-surface-1 text-cut-line border border-cut-line/40 tabular uppercase tracking-wider">
            Cut Line · {formatToPar(cutlineScoreToPar)}
          </span>
        </div>
      </td>
    </tr>
  );
}
