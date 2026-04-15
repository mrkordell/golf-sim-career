import { useParams } from '@tanstack/react-router';

import { useEvent } from '../../../hooks/useEvent';
import { LiveRoundCard } from './LiveRoundCard';

export function RoundCardPage() {
  const { eventId } = useParams({ from: '/events/$eventId' });
  const { event, isLoading } = useEvent(eventId);

  if (isLoading || !event) {
    return <p className="text-ink-secondary">Loading round card…</p>;
  }

  return <LiveRoundCard event={event} />;
}
