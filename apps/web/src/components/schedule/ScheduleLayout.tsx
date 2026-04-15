import { useMemo, useState } from 'react';

import { useDashboardData } from '../../hooks/useDashboardData';
import { ScheduleFilters, type ScheduleFilter } from './ScheduleFilters';
import { ScheduleTable } from './ScheduleTable';

export function ScheduleLayout() {
  const { bootstrap, currentEvent, isLoading, error } = useDashboardData();
  const [filter, setFilter] = useState<ScheduleFilter>('all');

  const schedule = bootstrap?.schedule ?? [];
  const filtered = useMemo(() => {
    if (filter === 'all') return schedule;
    if (filter === 'qualified') return schedule.filter((e) => e.playerQualified);
    if (filter === 'completed') return schedule.filter((e) => e.status === 'completed');
    if (filter === 'upcoming') {
      return schedule.filter((e) => e.status === 'scheduled' || e.status === 'in_progress');
    }
    return schedule;
  }, [schedule, filter]);

  if (error) {
    return (
      <div className="card-surface p-8">
        <h1 className="text-xl text-signal-danger">Unable to load schedule</h1>
        <p className="text-ink-secondary mt-2">{error}</p>
      </div>
    );
  }

  if (isLoading || !bootstrap) {
    return (
      <div className="card-surface p-8">
        <p className="text-ink-secondary">Loading season schedule…</p>
      </div>
    );
  }

  const currentEventId = currentEvent?.event.id ?? null;
  const season = bootstrap.currentSeason;

  return (
    <div className="grid gap-6">
      <header>
        <h1 className="text-3xl font-semibold text-ink-primary">
          {season.year} Season Schedule
        </h1>
        <p className="text-ink-secondary mt-1">
          {season.activeTourName} · {schedule.length} events
        </p>
      </header>

      <ScheduleFilters
        value={filter}
        onChange={setFilter}
        currentTourName={season.activeTourName}
      />

      <ScheduleTable
        events={filtered}
        bootstrap={bootstrap}
        currentEventId={currentEventId}
      />
    </div>
  );
}
