import { useEffect, useMemo } from 'react';
import { Outlet, useNavigate } from '@tanstack/react-router';

import { useDashboardData } from '../../hooks/useDashboardData';
import { resolvePlayerState, type PlayerState } from '../../lib/playerState';
import { PlayerStateProvider } from '../../lib/playerStateContext';
import { hasSeen } from '../../lib/seenFlags';
import { CutRevealTakeover } from '../reveals/CutRevealTakeover';
import { RecapRevealTakeover } from '../reveals/RecapRevealTakeover';
import { TopNav } from './TopNav';

const seenFlagsReader = { hasSeen };

export function AppShell() {
  const navigate = useNavigate();
  const { bootstrap, currentEvent, results, isLoading } = useDashboardData();

  // Guard: authenticated tree requires a player. If bootstrap reports
  // `player: null`, bounce into onboarding.
  useEffect(() => {
    if (!isLoading && bootstrap && bootstrap.player === null) {
      navigate({ to: '/onboarding' });
    }
  }, [bootstrap, isLoading, navigate]);

  const lastResult = results?.results[0] ?? null;

  // Resolve the player state once per render and hand it down via context +
  // through the TopNav. `useMemo` keeps reference-stability for the provider.
  const state: PlayerState = useMemo(
    () =>
      resolvePlayerState({
        bootstrap,
        currentEvent,
        lastResult,
        seenFlags: seenFlagsReader,
      }),
    [bootstrap, currentEvent, lastResult],
  );

  return (
    <PlayerStateProvider value={state}>
      <div className="min-h-screen bg-surface-0 text-ink-primary">
        <TopNav state={state} />
        <main className="min-w-0">
          <div className="max-w-[1360px] mx-auto px-6 py-8">
            <Outlet />
          </div>
        </main>

        {state.kind === 'cut-reveal-pending' ? (
          <CutRevealTakeover event={state.event} />
        ) : null}
        {state.kind === 'recap-pending' ? (
          <RecapRevealTakeover
            event={state.event}
            result={
              lastResult && lastResult.eventId === state.event.event.id ? lastResult : null
            }
          />
        ) : null}
      </div>
    </PlayerStateProvider>
  );
}
