import { EventTabLink } from './EventTabLink';

type EventTabsProps = {
  eventId: string;
};

export function EventTabs({ eventId }: EventTabsProps) {
  const params = { eventId };
  return (
    <nav
      role="tablist"
      aria-label="Event sections"
      className="border-b border-hairline bg-surface-1"
    >
      <div className="max-w-[1360px] mx-auto px-6 flex items-center gap-1">
        <EventTabLink to="/events/$eventId/preview" params={params}>
          Preview
        </EventTabLink>
        <EventTabLink to="/events/$eventId/leaderboard" params={params}>
          Leaderboard
        </EventTabLink>
        <EventTabLink to="/events/$eventId/card" params={params}>
          Card
        </EventTabLink>
        <EventTabLink to="/events/$eventId/recap" params={params}>
          Recap
        </EventTabLink>
      </div>
    </nav>
  );
}
