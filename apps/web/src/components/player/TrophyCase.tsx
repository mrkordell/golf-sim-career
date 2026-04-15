import { Trophy, Medal, Award } from 'lucide-react';

type TrophyCaseProps = {
  wins: number;
  top10s: number;
  /**
   * Majors made — the schema does not currently expose a "majors" tally per
   * competitor. Rendered as a greyed placeholder until backend support lands.
   */
  majors?: number;
};

export function TrophyCase({ wins, top10s, majors = 0 }: TrophyCaseProps) {
  return (
    <ul className="flex items-center gap-5" aria-label="Trophy case">
      <li className="flex items-center gap-2">
        <Trophy className="h-6 w-6 text-gold-500" aria-hidden />
        <span className="text-sm tabular text-ink-primary">
          <span className="font-semibold">{wins}</span>{' '}
          <span className="text-ink-tertiary">wins</span>
        </span>
      </li>
      <li className="flex items-center gap-2">
        <Medal className="h-6 w-6 text-ink-secondary" aria-hidden />
        <span className="text-sm tabular text-ink-primary">
          <span className="font-semibold">{top10s}</span>{' '}
          <span className="text-ink-tertiary">top 10s</span>
        </span>
      </li>
      <li
        className="flex items-center gap-2 opacity-40"
        title="Majors tracking coming soon"
      >
        <Award className="h-6 w-6 text-ink-tertiary" aria-hidden />
        <span className="text-sm tabular text-ink-tertiary">
          <span className="font-semibold">{majors}</span> majors
        </span>
      </li>
    </ul>
  );
}
