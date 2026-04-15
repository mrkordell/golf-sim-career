import type { EventDetail } from '@golf-sim/shared';
import { Link, useLocation } from '@tanstack/react-router';

type Stage = {
  key: string;
  label: string;
  route: '/events/$eventId/preview' | '/events/$eventId/leaderboard' | '/events/$eventId/card' | '/events/$eventId/recap';
  /** Round number, if this stage maps to a specific round. */
  round?: 1 | 2 | 3 | 4;
  /** Special stage identifier. */
  special?: 'preview' | 'briefing' | 'cut' | 'recap';
};

const STAGES: Stage[] = [
  { key: 'preview', label: 'Preview', route: '/events/$eventId/preview', special: 'preview' },
  { key: 'briefing', label: 'Briefing', route: '/events/$eventId/preview', special: 'briefing' },
  { key: 'r1', label: 'R1', route: '/events/$eventId/card', round: 1 },
  { key: 'r2', label: 'R2', route: '/events/$eventId/card', round: 2 },
  { key: 'cut', label: 'Cut', route: '/events/$eventId/leaderboard', special: 'cut' },
  { key: 'r3', label: 'R3', route: '/events/$eventId/card', round: 3 },
  { key: 'r4', label: 'R4', route: '/events/$eventId/card', round: 4 },
  { key: 'recap', label: 'Recap', route: '/events/$eventId/recap', special: 'recap' },
];

type EventRewindBreadcrumbProps = {
  event: EventDetail;
};

/**
 * Rewind breadcrumb — subtle, secondary navigation showing the event's
 * lifecycle. Completed stages render as filled dots, the current stage is
 * bolder, and future stages are muted + non-interactive. Past stages remain
 * clickable so the player can revisit any beat.
 */
export function EventRewindBreadcrumb({ event }: EventRewindBreadcrumbProps) {
  const { event: e, player, leaderboard, cutlineScoreToPar } = event;
  const human = leaderboard.find((l) => l.isHuman);
  const location = useLocation();

  const roundCompleted = (n: 1 | 2 | 3 | 4): boolean =>
    human ? human.rounds[n - 1] !== null : false;

  const cutComplete = cutlineScoreToPar !== null;
  const eventComplete = e.status === 'completed';

  function stageStatus(stage: Stage): 'done' | 'current' | 'upcoming' {
    if (stage.round) {
      if (roundCompleted(stage.round)) return 'done';
      if (player.nextRoundNumber === stage.round && e.status === 'in_progress') {
        return 'current';
      }
      return 'upcoming';
    }
    switch (stage.special) {
      case 'preview':
        return e.status === 'scheduled' ? 'current' : 'done';
      case 'briefing':
        return e.status === 'in_progress' || e.status === 'completed' ? 'done' : 'upcoming';
      case 'cut':
        if (cutComplete) return 'done';
        return roundCompleted(2) ? 'current' : 'upcoming';
      case 'recap':
        if (eventComplete) return 'current';
        return 'upcoming';
      default:
        return 'upcoming';
    }
  }

  // The currently viewed route (so the "active view" gets extra emphasis).
  function stageIsActiveView(stage: Stage): boolean {
    const path = location.pathname;
    if (stage.route.endsWith('preview')) return path.endsWith('/preview');
    if (stage.route.endsWith('leaderboard')) return path.endsWith('/leaderboard');
    if (stage.route.endsWith('card')) return path.endsWith('/card');
    if (stage.route.endsWith('recap')) return path.endsWith('/recap');
    return false;
  }

  return (
    <nav
      aria-label="Event timeline"
      className="border-b border-hairline bg-surface-1"
    >
      <div className="max-w-[1360px] mx-auto px-6 py-2 flex items-center gap-2 overflow-x-auto text-xs">
        {STAGES.map((stage, i) => {
          const status = stageStatus(stage);
          const isView = stageIsActiveView(stage);
          const disabled = status === 'upcoming';
          const dot = status === 'done' || status === 'current' ? '●' : '○';
          const toneClass =
            status === 'upcoming'
              ? 'text-ink-tertiary'
              : isView || status === 'current'
                ? 'text-ink-primary'
                : 'text-ink-secondary hover:text-ink-primary';
          const sizeClass = isView || status === 'current' ? 'text-sm font-semibold' : '';

          const content = (
            <span
              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded ${toneClass} ${sizeClass}`}
            >
              <span aria-hidden className="tabular">
                {dot}
              </span>
              {stage.label}
            </span>
          );

          return (
            <span key={stage.key} className="flex items-center gap-2 shrink-0">
              {disabled ? (
                <span aria-disabled className="opacity-60 cursor-default">
                  {content}
                </span>
              ) : (
                <Link
                  to={stage.route}
                  params={{ eventId: e.id }}
                  className="focus-ring rounded"
                >
                  {content}
                </Link>
              )}
              {i < STAGES.length - 1 ? (
                <span aria-hidden className="text-ink-tertiary/60">
                  ·
                </span>
              ) : null}
            </span>
          );
        })}
      </div>
    </nav>
  );
}
