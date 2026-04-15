import { useState } from 'react';

import { useStandingsData } from '../../hooks/useStandingsData';
import { StandingsTable } from './StandingsTable';
import { StandingsTabs, type StandingsView } from './StandingsTabs';
import { CardStatusBar } from './CardStatusBar';
import { CareerContextPanel } from './CareerContextPanel';
import { StatTile } from '../primitives/StatTile';
import { TourToggle } from './TourToggle';

function CardStatusPanel() {
  const { human, careerStatus, remainingEvents } = useStandingsData();

  if (!careerStatus) {
    return (
      <div className="card-surface p-6 text-ink-tertiary">
        Career status unavailable.
      </div>
    );
  }

  const position = careerStatus.currentStandingPosition ?? human?.position ?? null;
  const safeLine = careerStatus.targetLine;

  return (
    <div className="space-y-6">
      <div className="card-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
          <h2 className="text-lg font-semibold text-ink-primary">
            {careerStatus.seasonYear} Card Status
          </h2>
          <p className="text-sm text-ink-secondary tabular">
            {remainingEvents === null
              ? 'Season in progress'
              : `${remainingEvents} events remaining`}
          </p>
        </div>
        {position !== null ? (
          <CardStatusBar position={position} safeLine={safeLine} />
        ) : (
          <p className="text-ink-tertiary text-sm">
            Not enough data to compute card position yet.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatTile label="Events played">
          <span className="text-3xl font-semibold tabular text-ink-primary">
            {human?.eventsPlayed ?? 0}
          </span>
        </StatTile>
        <StatTile label="Cuts made">
          <span className="text-3xl font-semibold tabular text-ink-primary">
            {human?.cutsMade ?? 0}
          </span>
        </StatTile>
        <StatTile label="Current position">
          <span className="text-3xl font-semibold tabular text-ink-primary">
            {position ?? '—'}
          </span>
        </StatTile>
      </div>

      <CareerContextPanel careerStatus={careerStatus} />
    </div>
  );
}

export function StandingsLayout() {
  const { bootstrap, standings, pointsList, isLoading, error } = useStandingsData();
  const [view, setView] = useState<StandingsView>('points');

  if (error) {
    return (
      <div className="max-w-[1360px] mx-auto px-6 py-8">
        <div className="card-surface p-8">
          <h1 className="text-xl text-signal-danger">Unable to load standings</h1>
          <p className="text-ink-secondary mt-2">{error}</p>
        </div>
      </div>
    );
  }

  if (isLoading || !bootstrap) {
    return (
      <div className="max-w-[1360px] mx-auto px-6 py-8">
        <div className="card-surface p-8">
          <p className="text-ink-secondary">Loading standings…</p>
        </div>
      </div>
    );
  }

  const year = bootstrap.currentSeason.year;
  const tourName = standings?.tourName ?? bootstrap.currentSeason.activeTourName;
  const updatedAt = standings?.updatedAt
    ? new Date(standings.updatedAt).toLocaleString()
    : null;

  return (
    <div className="max-w-[1360px] mx-auto px-6 py-8 space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-ink-primary tabular">
            {year} Season Standings
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            {tourName}
            {updatedAt ? ` · Updated ${updatedAt}` : ''}
          </p>
        </div>
        <TourToggle currentTourName={tourName} />
      </header>
      <StandingsTabs value={view} onChange={setView} />
      {view === 'points' ? <StandingsTable entries={pointsList} sort="points" /> : null}
      {view === 'money' ? <StandingsTable entries={pointsList} sort="money" /> : null}
      {view === 'card' ? <CardStatusPanel /> : null}
    </div>
  );
}
