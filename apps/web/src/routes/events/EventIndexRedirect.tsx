import { useNavigate, useParams } from '@tanstack/react-router';
import { useEffect } from 'react';

import { useEvent } from '../../hooks/useEvent';
import { usePlayerState } from '../../lib/playerStateContext';

/**
 * `/events/:id` picks the tab that matches the *player's* state for this
 * event, not just the event's lifecycle. If the global PlayerState points at
 * this event we honor it; otherwise fall back to status-based routing.
 */
export function EventIndexRedirect() {
  const { eventId } = useParams({ from: '/events/$eventId' });
  const navigate = useNavigate();
  const { event, isLoading } = useEvent(eventId);
  const playerState = usePlayerState();

  useEffect(() => {
    if (!event) return;

    const playerStateEventId = (() => {
      switch (playerState.kind) {
        case 'round-ready':
        case 'round-active':
        case 'round-complete-between':
        case 'cut-reveal-pending':
        case 'missed-cut':
        case 'recap-pending':
          return playerState.event.event.id;
        case 'event-week':
          return playerState.event.id;
        default:
          return null;
      }
    })();

    const target = (() => {
      if (playerStateEventId === eventId) {
        switch (playerState.kind) {
          case 'round-active':
            return '/events/$eventId/card';
          case 'round-ready':
          case 'round-complete-between':
          case 'event-week':
            return '/events/$eventId/preview';
          case 'missed-cut':
          case 'cut-reveal-pending':
            return '/events/$eventId/leaderboard';
          case 'recap-pending':
            return '/events/$eventId/recap';
          default:
            break;
        }
      }
      // Fallback: event-status based routing.
      if (event.event.status === 'scheduled') return '/events/$eventId/preview';
      if (event.event.status === 'completed') return '/events/$eventId/recap';
      return '/events/$eventId/leaderboard';
    })();

    void navigate({ to: target, params: { eventId }, replace: true });
  }, [event, eventId, navigate, playerState]);

  return isLoading ? <p className="text-ink-secondary">Loading event…</p> : null;
}
