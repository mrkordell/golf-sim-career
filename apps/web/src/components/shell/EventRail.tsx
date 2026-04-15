import { Link } from '@tanstack/react-router';

import { useDashboardData } from '../../hooks/useDashboardData';
import { CutChip } from '../primitives/CutChip';
import { RoundDots } from '../primitives/RoundDots';
import { ScoreValue } from '../primitives/ScoreValue';

export function EventRail() {
  const { bootstrap, currentEvent, standings } = useDashboardData();

  if (!currentEvent) {
    return (
      <aside className="hidden lg:block w-[240px] shrink-0 sticky top-14 self-start border-r border-hairline bg-surface-1 min-h-[calc(100vh-3.5rem)] p-5">
        <p className="text-sm text-ink-tertiary">Loading event...</p>
      </aside>
    );
  }

  const { event, course, player, cutlineScoreToPar, leaderboard } = currentEvent;
  const humanRounds = leaderboard.find((l) => l.isHuman)?.rounds ?? [null, null, null, null];
  const humanStanding = standings?.leaderboard.find((l) => l.isHuman);

  const nextEvent = bootstrap?.schedule
    .filter((e) => new Date(e.startsAt) > new Date(event.startsAt))
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())[0];

  return (
    <aside className="hidden lg:flex flex-col w-[240px] shrink-0 sticky top-14 self-start border-r border-hairline bg-surface-1 min-h-[calc(100vh-3.5rem)] p-5 gap-6">
      <Link
        to="/events/$eventId"
        params={{ eventId: event.id }}
        className="block focus-ring rounded-md -m-1 p-1"
      >
        <p className="text-[11px] uppercase tracking-[0.14em] text-ink-tertiary">
          Current Event
        </p>
        <h3 className="mt-2 text-base font-semibold text-ink-primary leading-tight hover:text-brand-400 transition-colors">
          {event.name}
        </h3>
        <p className="text-xs text-ink-tertiary mt-1">{course.name}</p>

        <div className="mt-4">
          <RoundDots rounds={humanRounds} />
        </div>
        <div className="mt-4">
          <ScoreValue value={player.totalScoreToPar} className="text-3xl font-semibold" />
        </div>
        <div className="mt-3">
          <CutChip
            cutlineScoreToPar={cutlineScoreToPar}
            playerScoreToPar={player.totalScoreToPar}
            playerStatus={player.status}
            roundsCompleted={player.roundsCompleted}
          />
        </div>
      </Link>

      {humanStanding ? (
        <Link
          to="/standings"
          className="block focus-ring rounded-md -m-1 p-1 hover:bg-surface-2/60 transition-colors"
        >
          <p className="text-[11px] uppercase tracking-[0.14em] text-ink-tertiary">
            Standing
          </p>
          <p className="mt-2 text-sm text-ink-primary tabular">
            T{humanStanding.position} · {humanStanding.points} pts
          </p>
        </Link>
      ) : null}

      {nextEvent ? (
        <section>
          <p className="text-[11px] uppercase tracking-[0.14em] text-ink-tertiary">Next Up</p>
          <p className="mt-2 text-sm text-ink-primary">{nextEvent.name}</p>
          <p className="text-xs text-ink-tertiary tabular">
            {new Date(nextEvent.startsAt).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
            })}
          </p>
        </section>
      ) : null}
    </aside>
  );
}
