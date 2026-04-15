import { Link } from '@tanstack/react-router';

import { Card } from '../../primitives/Card';
import { Button } from '../../primitives/Button';

type EmptyBriefingProps = {
  eventId: string;
  message?: string;
};

export function EmptyBriefing({ eventId, message = 'Event complete — see recap.' }: EmptyBriefingProps) {
  return (
    <Card id="briefing" className="flex items-center justify-between gap-4">
      <p className="text-sm text-ink-secondary">{message}</p>
      <Link to="/events/$eventId/recap" params={{ eventId }}>
        <Button variant="secondary">View Recap</Button>
      </Link>
    </Card>
  );
}
