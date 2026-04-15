import { Link } from '@tanstack/react-router';

import { Button } from '../../primitives/Button';
import { Card } from '../../primitives/Card';
import { ScoreValue } from '../../primitives/ScoreValue';

type RoundCompleteBannerProps = {
  eventId: string;
  roundNumber: number;
  scoreToPar: number | null;
  hasNextRound: boolean;
  tournamentComplete: boolean;
};

export function RoundCompleteBanner({
  eventId,
  roundNumber,
  scoreToPar,
  hasNextRound,
  tournamentComplete,
}: RoundCompleteBannerProps) {
  return (
    <Card className="flex flex-col gap-4 border border-brand-500/40 bg-brand-600/10">
      <div className="flex flex-col gap-1">
        <span className="text-[11px] uppercase tracking-[0.14em] text-brand-400">
          {tournamentComplete ? 'Tournament complete' : 'Round complete'}
        </span>
        <h2 className="text-2xl font-semibold text-ink-primary flex items-baseline gap-3">
          Round {roundNumber} posted
          <ScoreValue value={scoreToPar} className="text-xl" />
        </h2>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link to="/events/$eventId/leaderboard" params={{ eventId }}>
          <Button>View Leaderboard</Button>
        </Link>
        {tournamentComplete ? (
          <Link to="/events/$eventId/recap" params={{ eventId }}>
            <Button variant="secondary">View Recap</Button>
          </Link>
        ) : hasNextRound ? (
          <Link to="/events/$eventId/preview" params={{ eventId }} hash="briefing">
            <Button variant="secondary">Continue to next round</Button>
          </Link>
        ) : null}
      </div>
    </Card>
  );
}
