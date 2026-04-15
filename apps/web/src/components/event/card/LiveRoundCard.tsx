import type { EventDetail } from '@golf-sim/shared';
import { useState } from 'react';

import { useStartRound } from '../../../hooks/useStartRound';
import { useSubmitHole } from '../../../hooks/useSubmitHole';
import { usePunctuationEngine } from '../../../hooks/usePunctuationEngine';
import { LiveLeaderboardPanel } from '../../home/LiveLeaderboardPanel';
import { PunctuationLayer } from '../../moments/PunctuationLayer';
import { GroupScorecard } from './GroupScorecard';
import { HoleEntryPanel } from './HoleEntryPanel';
import { PostWholeRoundDialog } from './PostWholeRoundDialog';
import { RoundCompleteBanner } from './RoundCompleteBanner';
import { RoundHeader } from './RoundHeader';
import { StartRoundCard } from './StartRoundCard';
import { holeParFor } from './holeMath';

type LiveRoundCardProps = {
  event: EventDetail;
};

const TOTAL_ROUNDS = 4;

export function LiveRoundCard({ event }: LiveRoundCardProps) {
  const { event: e, course, player, leaderboard, roundSetups } = event;
  const human = leaderboard.find((l) => l.isHuman);
  const roundNumber = Math.min(Math.max(player.nextRoundNumber, 1), TOTAL_ROUNDS);
  const setup = roundSetups[roundNumber - 1] ?? null;

  const startRound = useStartRound(e.id);
  const submitHole = useSubmitHole(e.id);
  const punctuation = usePunctuationEngine(event);

  // Track explicit "I just clicked Start" within this session so we can flip
  // from the StartRoundCard to the live UI even when the backend hasn't yet
  // recorded a hole score. Reset on round roll-over.
  const [startedInSession, setStartedInSession] = useState<number | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [startError, setStartError] = useState<string | null>(null);
  const [holeError, setHoleError] = useState<string | null>(null);

  if (!human) {
    return (
      <p className="text-ink-secondary">
        You&rsquo;re not in the field for this event.
      </p>
    );
  }

  const canEnter = player.status === 'active' && player.qualified;
  if (!canEnter) {
    return (
      <p className="text-sm text-ink-tertiary">
        {player.status === 'cut'
          ? 'You missed the cut at this event.'
          : player.status === 'not_qualified'
            ? 'You are not qualified to enter a round here.'
            : 'No round available to enter.'}
      </p>
    );
  }

  const allRoundsDone = player.roundsCompleted >= TOTAL_ROUNDS;
  const thruHole = human.thruHole;
  const currentRoundHoleScores = human.currentRoundHoleScores;
  const hasPostedCurrentRound = thruHole >= 18;

  if (allRoundsDone) {
    return (
      <RoundCompleteBanner
        eventId={e.id}
        roundNumber={TOTAL_ROUNDS}
        scoreToPar={human.todayScoreToPar ?? null}
        hasNextRound={false}
        tournamentComplete
      />
    );
  }

  // Pre-start gate: show StartRoundCard unless we've started (backend shows
  // any progress on the round, or we explicitly clicked Start this session).
  const hasProgress = thruHole > 0;
  const started = hasProgress || startedInSession === roundNumber;

  async function handleStart() {
    setStartError(null);
    try {
      await startRound.mutateAsync(roundNumber);
      setStartedInSession(roundNumber);
    } catch (err) {
      setStartError(err instanceof Error ? err.message : 'Could not start round.');
    }
  }

  if (!started) {
    return (
      <div className="max-w-[720px] mx-auto flex flex-col gap-6">
        <StartRoundCard
          event={event}
          roundNumber={roundNumber}
          setup={setup}
          starting={startRound.isPending}
          error={startError}
          onStart={() => void handleStart()}
        />
        <div className="flex justify-center">
          <PostWholeRoundDialog
            eventId={e.id}
            coursePar={course.par}
            roundNumber={roundNumber}
            onPosted={(strokes) =>
              setBanner(`Round ${roundNumber} posted — ${strokes} strokes.`)
            }
          />
        </div>
        {banner ? (
          <div className="rounded-[10px] border border-brand-500/40 bg-brand-600/10 text-brand-400 px-4 py-2 text-sm">
            {banner}
          </div>
        ) : null}
      </div>
    );
  }

  // Round-in-progress or completed-this-round view.
  const partners = player.schedule[roundNumber - 1]?.playingPartners ?? [];
  const currentHole = Math.min(thruHole + 1, 18);
  const currentPar = holeParFor(course.par, currentHole);
  const tournamentComplete = player.roundsCompleted + (hasPostedCurrentRound ? 0 : 0) >= TOTAL_ROUNDS;

  async function handleHoleSubmit(strokes: number) {
    setHoleError(null);
    try {
      await submitHole.mutateAsync({
        roundNumber,
        holeIndex: currentHole,
        strokes,
      });
    } catch (err) {
      setHoleError(err instanceof Error ? err.message : 'Could not post hole.');
    }
  }

  const mainColumn = (
    <div className="flex flex-col gap-6 min-w-0">
      {banner ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-[10px] border border-brand-500/40 bg-brand-600/10 text-brand-400 px-4 py-2 text-sm"
        >
          {banner}
        </div>
      ) : null}

      <RoundHeader
        eventName={e.name}
        roundNumber={roundNumber}
        thruHole={thruHole}
        coursePar={course.par}
        currentRoundHoleScores={currentRoundHoleScores}
        cutlineScoreToPar={event.cutlineScoreToPar}
        playerScoreToPar={player.totalScoreToPar}
        playerStatus={player.status}
        roundsCompleted={player.roundsCompleted}
      />

      <GroupScorecard
        coursePar={course.par}
        currentHole={currentHole}
        human={human}
        partners={partners}
        leaderboard={leaderboard}
      />

      {hasPostedCurrentRound ? (
        <RoundCompleteBanner
          eventId={e.id}
          roundNumber={roundNumber}
          scoreToPar={human.todayScoreToPar ?? human.scoreTodayToPar ?? null}
          hasNextRound={roundNumber < TOTAL_ROUNDS}
          tournamentComplete={tournamentComplete}
        />
      ) : (
        <>
          {holeError ? (
            <div className="rounded-[10px] border border-over-par/40 bg-over-par/10 text-over-par px-3 py-2 text-sm">
              {holeError}
            </div>
          ) : null}
          <HoleEntryPanel
            holeNumber={currentHole}
            par={currentPar}
            submitting={submitHole.isPending}
            onSubmit={(strokes) => void handleHoleSubmit(strokes)}
          />
        </>
      )}

      <div className="flex justify-center pt-2">
        <PostWholeRoundDialog
          eventId={e.id}
          coursePar={course.par}
          roundNumber={roundNumber}
          onPosted={(strokes) =>
            setBanner(`Round ${roundNumber} posted — ${strokes} strokes.`)
          }
        />
      </div>
    </div>
  );

  // Embedded leaderboard — no polling. Each hole-submit already seeds a
  // fresh EventDetail into the ['event', eventId] cache, so the panel
  // refreshes synchronously with the player's turn-based clock ticks.
  const leaderboardColumn = (
    <aside className="lg:sticky lg:top-4 lg:self-start">
      <LiveLeaderboardPanel event={event} polling="off" />
    </aside>
  );

  return (
    <div className="max-w-[1440px] mx-auto">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        {mainColumn}
        {leaderboardColumn}
      </div>
      <PunctuationLayer moments={punctuation.moments} onExpire={punctuation.expire} />
    </div>
  );
}
