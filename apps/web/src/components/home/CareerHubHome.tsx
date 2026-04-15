import type { ReactNode } from 'react';

import { usePlayerState } from '../../lib/playerStateContext';
import { ImportsBanner } from '../domain/ImportsBanner';
import { useCareerHubData, daysUntil } from './hooks/useCareerHubData';
import { LiveLeaderboardPanel } from './LiveLeaderboardPanel';
import { NextEventPanel } from './NextEventPanel';
import { RecentResultsPanel } from './RecentResultsPanel';
import { SeasonStrip } from './SeasonStrip';
import { TournamentContextStrip } from './TournamentContextStrip';
import { UpcomingEventsPanel } from './UpcomingEventsPanel';
import { YourRoundsPanel } from './YourRoundsPanel';
import { BetweenEventsAction } from './nextActionContent/BetweenEventsAction';
import { EventWeekAction } from './nextActionContent/EventWeekAction';
import { MissedCutAction } from './nextActionContent/MissedCutAction';
import { RoundActiveAction } from './nextActionContent/RoundActiveAction';
import { RoundCompleteBetweenAction } from './nextActionContent/RoundCompleteBetweenAction';
import { RoundReadyAction } from './nextActionContent/RoundReadyAction';

/**
 * Career Hub home — a multi-region dashboard replacing the single-hero home.
 *
 * The PlayerState resolver determines:
 *  1. The Next Action card's content + CTA
 *  2. Which ambient regions are visible (tournament strip, leaderboard,
 *     your rounds, between-events panels)
 *  3. Visual tone
 *
 * Reveal takeovers (cut, recap, simulate-to-tee-time) mount at AppShell and
 * continue to layer above this hub — they're interruptions, not content.
 */
export function CareerHubHome() {
  const state = usePlayerState();
  const data = useCareerHubData();

  if (data.error) {
    return (
      <div className="card-surface p-8">
        <h1 className="text-xl text-signal-danger">Unable to load dashboard</h1>
        <p className="text-ink-secondary mt-2">{data.error}</p>
      </div>
    );
  }

  if (data.isLoading || !data.bootstrapReady) {
    return (
      <div className="card-surface p-8">
        <p className="text-ink-secondary">Loading your season…</p>
      </div>
    );
  }

  const { currentEvent } = data;

  // Build state-specific Next Action content + decide which regions render.
  let nextAction: ReactNode = null;
  let showTournamentStrip = false;
  let showLeaderboard = false;
  let showYourRounds = false;
  let showBetweenEventsRegions = false;

  switch (state.kind) {
    case 'between-events':
      nextAction = (
        <BetweenEventsAction nextEvent={state.nextEvent} daysUntil={state.daysUntil} />
      );
      showBetweenEventsRegions = true;
      break;
    case 'event-week':
      nextAction = (
        <EventWeekAction event={state.event} hoursUntilFirstTee={state.hoursUntilFirstTee} />
      );
      showTournamentStrip = true;
      showLeaderboard = true;
      break;
    case 'round-ready':
      nextAction = <RoundReadyAction event={state.event} roundNumber={state.roundNumber} />;
      showTournamentStrip = true;
      showLeaderboard = true;
      showYourRounds = true;
      break;
    case 'round-active':
      nextAction = (
        <RoundActiveAction
          event={state.event}
          roundNumber={state.roundNumber}
          thruHole={state.thruHole}
        />
      );
      showTournamentStrip = true;
      showLeaderboard = true;
      showYourRounds = true;
      break;
    case 'round-complete-between':
      nextAction = (
        <RoundCompleteBetweenAction
          event={state.event}
          roundNumber={state.roundNumber}
          nextRoundNumber={state.nextRoundNumber}
        />
      );
      showTournamentStrip = true;
      showLeaderboard = true;
      showYourRounds = true;
      break;
    case 'missed-cut':
      nextAction = <MissedCutAction event={state.event} nextEvent={state.nextEvent} />;
      showTournamentStrip = true;
      showLeaderboard = true;
      showYourRounds = true;
      break;
    // cut-reveal-pending / recap-pending / idle: the AppShell overlay covers
    // the pending states; for idle we fall back to a between-events style
    // layout if we have a next event, else a quiet empty state.
    case 'cut-reveal-pending':
    case 'recap-pending':
    case 'idle':
    default:
      if (data.nextEvent) {
        showBetweenEventsRegions = true;
      }
      break;
  }

  const leaderboardEvent = showLeaderboard && currentEvent ? currentEvent : null;
  const yourRoundsEvent = showYourRounds && currentEvent ? currentEvent : null;

  return (
    <div className="flex flex-col gap-6 max-w-[1360px] mx-auto w-full">
      {showTournamentStrip && currentEvent ? (
        <TournamentContextStrip event={currentEvent} />
      ) : null}

      {showBetweenEventsRegions && data.nextEvent ? (
        <>
          <NextEventPanel
            event={data.nextEvent}
            daysUntil={daysUntil(data.nextEvent.startsAt)}
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RecentResultsPanel results={data.recentResults} />
            <UpcomingEventsPanel events={data.upcoming.slice(1)} />
          </div>
        </>
      ) : nextAction ? (
        // Live-event layouts: 12-col grid, Next Action on the left, ambient
        // regions on the right.
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 flex flex-col gap-6">
            {nextAction}
            {yourRoundsEvent ? <YourRoundsPanel event={yourRoundsEvent} /> : null}
          </div>
          <div className="lg:col-span-7 flex flex-col gap-6">
            {leaderboardEvent ? <LiveLeaderboardPanel event={leaderboardEvent} /> : null}
          </div>
        </div>
      ) : (
        <div className="card-surface p-8">
          <h1 className="text-xl text-ink-primary">No active season</h1>
          <p className="text-ink-secondary mt-2">
            Once a season kicks off, your next action shows up here.
          </p>
        </div>
      )}

      <SeasonStrip season={data.season} />
      <ImportsBanner imports={data.imports} />
    </div>
  );
}
