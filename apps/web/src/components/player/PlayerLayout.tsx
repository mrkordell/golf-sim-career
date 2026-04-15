import { useState } from 'react';

import { usePlayerData } from '../../hooks/usePlayerData';
import { HistoryList } from './HistoryList';
import { OverviewPanel } from './OverviewPanel';
import { PlayerHero } from './PlayerHero';
import { PlayerTabs, type PlayerView } from './PlayerTabs';
import { StatsPanel } from './StatsPanel';
import { StatTile } from '../primitives/StatTile';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function PlayerLayout() {
  const { bootstrap, standings, human, stats, historyRows, isLoading, error } =
    usePlayerData();
  const [view, setView] = useState<PlayerView>('overview');

  if (error) {
    return (
      <div className="max-w-[1360px] mx-auto px-6 py-8">
        <div className="card-surface p-8">
          <h1 className="text-xl text-signal-danger">Unable to load player</h1>
          <p className="text-ink-secondary mt-2">{error}</p>
        </div>
      </div>
    );
  }

  if (isLoading || !bootstrap) {
    return (
      <div className="max-w-[1360px] mx-auto px-6 py-8">
        <div className="card-surface p-8">
          <p className="text-ink-secondary">Loading player…</p>
        </div>
      </div>
    );
  }

  const player = bootstrap.player;
  const name = player?.name ?? human?.competitorName ?? 'Player';
  const tourName = standings?.tourName ?? bootstrap.currentSeason.activeTourName;
  const year = bootstrap.currentSeason.year;

  return (
    <>
      <PlayerHero
        competitorName={name}
        tourName={tourName}
        year={year}
        human={human}
        player={player}
      />
      <PlayerTabs value={view} onChange={setView} />
      <div className="max-w-[1360px] mx-auto px-6 py-8">
        {view === 'overview' ? (
          <OverviewPanel
            starts={stats.starts}
            wins={stats.wins}
            earnings={stats.earnings}
            bestFinish={stats.bestFinish}
            recentForm={stats.recentForm}
            seasonYear={year}
            tourName={tourName}
            cutsMade={stats.cuts}
            points={stats.points}
          />
        ) : null}
        {view === 'stats' ? (
          <div className="space-y-6">
            {player ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatTile
                  label="Handicap Index"
                  footer={`Updated ${formatDate(player.updatedAt)}`}
                >
                  <span className="text-5xl font-semibold tabular font-mono text-ink-primary">
                    {player.handicapIndex.toFixed(1)}
                  </span>
                </StatTile>
                <StatTile label="Scoring Avg">
                  <span className="text-4xl font-semibold tabular text-ink-primary">
                    {player.scoringAverageMean.toFixed(1)}
                  </span>
                </StatTile>
                <StatTile label="Scoring σ" footer="Lower is more consistent">
                  <span className="text-4xl font-semibold tabular text-ink-primary">
                    {player.scoringStdev.toFixed(2)}
                  </span>
                </StatTile>
              </div>
            ) : null}
            <StatsPanel
              scoringAvg={stats.scoringAvg}
              cutPct={stats.cutPct}
              t10Pct={stats.t10Pct}
              winPct={stats.winPct}
              tourSplits={stats.tourSplits}
            />
          </div>
        ) : null}
        {view === 'history' ? <HistoryList rows={historyRows} /> : null}
      </div>
    </>
  );
}
