import { useParams } from '@tanstack/react-router';

import { useEvent } from '../../../hooks/useEvent';
import { usePlayer } from '../../../hooks/usePlayer';
import { PreRoundBriefing } from '../briefing/PreRoundBriefing';
import { CoursePanel } from './CoursePanel';
import { FieldPanel } from './FieldPanel';
import { QualificationPanel } from './QualificationPanel';

export function PreviewPage() {
  const { eventId } = useParams({ from: '/events/$eventId' });
  const { event, isLoading } = useEvent(eventId);
  const { data: player } = usePlayer();

  if (isLoading || !event) {
    return <p className="text-ink-secondary">Loading preview…</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <PreRoundBriefing event={event} player={player ?? null} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <CoursePanel course={event.course} />
        <FieldPanel event={event} />
        <QualificationPanel event={event} />
      </div>
    </div>
  );
}
