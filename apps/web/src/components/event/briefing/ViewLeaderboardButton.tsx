import { Link } from '@tanstack/react-router';

import { Button } from '../../primitives/Button';

type ViewLeaderboardButtonProps = {
  eventId: string;
};

export function ViewLeaderboardButton({ eventId }: ViewLeaderboardButtonProps) {
  return (
    <Link to="/events/$eventId/leaderboard" params={{ eventId }}>
      <Button variant="secondary">View Leaderboard</Button>
    </Link>
  );
}
