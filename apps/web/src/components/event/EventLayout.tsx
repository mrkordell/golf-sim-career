import { Outlet, useParams } from '@tanstack/react-router';

import { useEvent } from '../../hooks/useEvent';
import { EventHeroStrip } from './EventHeroStrip';
import { EventRewindBreadcrumb } from './EventRewindBreadcrumb';

export function EventLayout() {
  const { eventId } = useParams({ from: '/events/$eventId' });
  const { event, isLoading, error } = useEvent(eventId);

  if (error) {
    return (
      <div className="max-w-[1360px] mx-auto px-6 py-8">
        <div className="card-surface p-8">
          <h1 className="text-xl text-signal-danger">Unable to load event</h1>
          <p className="text-ink-secondary mt-2">{error}</p>
        </div>
      </div>
    );
  }

  if (isLoading || !event) {
    return (
      <div className="max-w-[1360px] mx-auto px-6 py-8">
        <div className="card-surface p-8">
          <p className="text-ink-secondary">Loading event…</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <EventHeroStrip event={event} />
      <EventRewindBreadcrumb event={event} />
      <div className="max-w-[1360px] mx-auto px-6 py-8">
        <Outlet />
      </div>
    </>
  );
}
