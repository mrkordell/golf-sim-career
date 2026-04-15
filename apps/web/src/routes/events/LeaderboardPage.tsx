import { useParams } from '@tanstack/react-router';
import { useMemo, useState } from 'react';

import { useEvent } from '../../hooks/useEvent';
import { LeaderboardFilters, type CutFilter } from '../../components/event/leaderboard/LeaderboardFilters';
import { LeaderboardFooterStats } from '../../components/event/leaderboard/LeaderboardFooterStats';
import { LeaderboardTable } from '../../components/event/leaderboard/LeaderboardTable';
import { LiveIndicator } from '../../components/event/leaderboard/LiveIndicator';

export function LeaderboardPage() {
  const { eventId } = useParams({ from: '/events/$eventId' });
  const { event, isLoading } = useEvent(eventId, { polling: 'live' });
  const [filter, setFilter] = useState<CutFilter>('all');

  const counts = useMemo(() => {
    const all = event?.leaderboard.length ?? 0;
    const missed = event?.leaderboard.filter((e) => e.status === 'cut').length ?? 0;
    return { all, made: all - missed, missed };
  }, [event]);

  if (isLoading || !event) {
    return <p className="text-ink-secondary">Loading leaderboard…</p>;
  }

  const filtered = event.leaderboard.filter((entry) => {
    if (filter === 'made') return entry.status !== 'cut';
    if (filter === 'missed') return entry.status === 'cut';
    return true;
  });

  const anyLive =
    event.event.status === 'in_progress' &&
    event.leaderboard.some((e) => e.thruHole > 0 && e.thruHole < 18);

  return (
    <div>
      <div className="flex items-center justify-between">
        <LeaderboardFilters
          counts={counts}
          value={filter}
          onChange={setFilter}
          currentRound={event.currentRound}
        />
        {anyLive ? <LiveIndicator /> : null}
      </div>
      <LeaderboardTable
        event={event}
        entries={filtered}
        showCutDivider={filter === 'all'}
      />
      <LeaderboardFooterStats entries={event.leaderboard} />
    </div>
  );
}
