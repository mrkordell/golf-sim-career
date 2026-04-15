import { describe, expect, test } from 'bun:test';
import type {
  BootstrapResponse,
  EventDetail,
  Event as EventSummary,
  LeaderboardEntry,
  PlayerEventStatusWithSchedule,
} from '@golf-sim/shared';

import { resolvePlayerState, type SeenFlagReader } from './playerState';

const NOW = new Date('2026-04-14T12:00:00Z');

const neverSeen: SeenFlagReader = { hasSeen: () => false };
const alwaysSeen: SeenFlagReader = { hasSeen: () => true };

function makeEvent(overrides: Partial<EventSummary> = {}): EventSummary {
  return {
    id: 'evt-1',
    seasonId: 'season-1',
    tourId: 'tour-1',
    courseId: 'course-1',
    name: 'Test Open',
    slug: 'test-open',
    eventType: 'regular',
    status: 'scheduled',
    fieldSize: 120,
    purse: 1_000_000,
    startsAt: '2026-04-20T14:00:00Z',
    endsAt: '2026-04-23T22:00:00Z',
    isMajor: false,
    isElevated: false,
    playerQualified: true,
    playerQualificationReason: null,
    conditionsLabel: 'Calm',
    conditionsModifier: 0,
    ...overrides,
  };
}

function makePlayer(
  overrides: Partial<PlayerEventStatusWithSchedule> = {},
): PlayerEventStatusWithSchedule {
  return {
    competitorId: 'human-1',
    competitorName: 'You',
    nextRoundNumber: 1,
    roundsCompleted: 0,
    totalScoreToPar: 0,
    status: 'active',
    qualified: true,
    qualificationReason: null,
    schedule: [],
    ...overrides,
  };
}

function makeLeaderboardEntry(
  overrides: Partial<LeaderboardEntry> = {},
): LeaderboardEntry {
  return {
    competitorId: 'human-1',
    competitorName: 'You',
    isHuman: true,
    position: 1,
    status: 'active',
    thruRound: 0,
    todayScoreToPar: null,
    totalScoreToPar: 0,
    totalStrokes: 0,
    rounds: [null, null, null, null],
    thruHole: 0,
    scoreTodayToPar: null,
    currentRoundHoleScores: [],
    ...overrides,
  };
}

function makeDetail(
  eventOverrides: Partial<EventSummary>,
  playerOverrides: Partial<PlayerEventStatusWithSchedule>,
  human: Partial<LeaderboardEntry>,
  others: LeaderboardEntry[] = [],
  cutline: number | null = null,
  currentRound = 1,
): EventDetail {
  return {
    event: makeEvent(eventOverrides),
    course: {
      id: 'course-1',
      name: 'Test GC',
      source: 'gspro',
      sourceUrl: 'https://example.com/course',
      gsproCourseName: 'Test GC',
      par: 72,
      yardage: 7200,
      difficultyRating: 1,
    },
    currentRound,
    cutlineScoreToPar: cutline,
    player: makePlayer(playerOverrides),
    leaderboard: [makeLeaderboardEntry(human), ...others],
    roundSetups: [],
  };
}

function makeBootstrap(schedule: EventSummary[]): BootstrapResponse {
  return {
    tours: [],
    currentSeason: {
      seasonId: 'season-1',
      year: 2026,
      activeTourId: 'tour-1',
      activeTourName: 'PGA',
      nextEventId: schedule[0]?.id ?? '',
      nextEventName: schedule[0]?.name ?? '',
      nextEventStartsAt: schedule[0]?.startsAt ?? NOW.toISOString(),
    },
    schedule,
    courses: [],
    player: {
      id: '00000000-0000-0000-0000-000000000001',
      name: 'You',
      nationality: null,
      handicapIndex: 5,
      scoringAverageMean: 72,
      scoringStdev: 3,
      preferredTeeBox: 'member',
      difficultyPreference: 'contender',
      homeCoursePar: 72,
      onboardedAt: NOW.toISOString(),
      createdAt: NOW.toISOString(),
      updatedAt: NOW.toISOString(),
    },
  };
}

describe('resolvePlayerState', () => {
  test('idle when no bootstrap', () => {
    const state = resolvePlayerState({
      bootstrap: undefined,
      currentEvent: undefined,
      lastResult: null,
      seenFlags: neverSeen,
      now: NOW,
    });
    expect(state.kind).toBe('idle');
  });

  test('between-events when no current event and future event scheduled', () => {
    const future = makeEvent({
      id: 'evt-future',
      startsAt: '2026-04-25T14:00:00Z',
    });
    const state = resolvePlayerState({
      bootstrap: makeBootstrap([future]),
      currentEvent: undefined,
      lastResult: null,
      seenFlags: neverSeen,
      now: NOW,
    });
    expect(state.kind).toBe('between-events');
    if (state.kind === 'between-events') {
      expect(state.nextEvent.id).toBe('evt-future');
      expect(state.daysUntil).toBeGreaterThan(10);
    }
  });

  test('event-week when event starts within 48h', () => {
    const event = makeEvent({
      id: 'evt-soon',
      status: 'scheduled',
      startsAt: '2026-04-15T14:00:00Z', // ~26h out
    });
    const detail = makeDetail(
      { id: 'evt-soon', status: 'scheduled', startsAt: '2026-04-15T14:00:00Z' },
      {},
      {},
    );
    const state = resolvePlayerState({
      bootstrap: makeBootstrap([event]),
      currentEvent: detail,
      lastResult: null,
      seenFlags: neverSeen,
      now: NOW,
    });
    expect(state.kind).toBe('event-week');
  });

  test('round-ready when event in_progress and no holes posted yet', () => {
    const detail = makeDetail(
      { status: 'in_progress' },
      { nextRoundNumber: 1, roundsCompleted: 0 },
      { currentRoundHoleScores: [], rounds: [null, null, null, null] },
    );
    const state = resolvePlayerState({
      bootstrap: makeBootstrap([detail.event]),
      currentEvent: detail,
      lastResult: null,
      seenFlags: neverSeen,
      now: NOW,
    });
    expect(state.kind).toBe('round-ready');
    if (state.kind === 'round-ready') expect(state.roundNumber).toBe(1);
  });

  test('round-active when player has posted 1-17 holes', () => {
    const detail = makeDetail(
      { status: 'in_progress' },
      { nextRoundNumber: 1, roundsCompleted: 0 },
      { currentRoundHoleScores: [4, 5, 3, 4], thruHole: 4 },
    );
    const state = resolvePlayerState({
      bootstrap: makeBootstrap([detail.event]),
      currentEvent: detail,
      lastResult: null,
      seenFlags: neverSeen,
      now: NOW,
    });
    expect(state.kind).toBe('round-active');
    if (state.kind === 'round-active') {
      expect(state.thruHole).toBe(4);
      expect(state.roundNumber).toBe(1);
    }
  });

  test('round-ready wins over round-complete-between per precedence', () => {
    // Player just finished R1; R2 hasn't started. Per spec precedence,
    // round-ready dominates because the next-round CTA is the primary intent.
    const detail = makeDetail(
      { status: 'in_progress' },
      { nextRoundNumber: 2, roundsCompleted: 1 },
      {
        currentRoundHoleScores: [],
        rounds: [72, null, null, null],
        thruRound: 1,
      },
      [],
      null,
      2,
    );
    const state = resolvePlayerState({
      bootstrap: makeBootstrap([detail.event]),
      currentEvent: detail,
      lastResult: null,
      seenFlags: neverSeen,
      now: NOW,
    });
    expect(state.kind).toBe('round-ready');
    if (state.kind === 'round-ready') expect(state.roundNumber).toBe(2);
  });

  test('cut-reveal-pending fires when field R2 complete and unseen', () => {
    const detail = makeDetail(
      { status: 'in_progress' },
      { nextRoundNumber: 3, roundsCompleted: 2, status: 'active' },
      {
        rounds: [70, 71, null, null],
        thruRound: 2,
        currentRoundHoleScores: [],
      },
      [
        makeLeaderboardEntry({
          competitorId: 'ai-1',
          competitorName: 'AI 1',
          isHuman: false,
          position: 2,
          status: 'cut',
          rounds: [80, 82, null, null],
          thruRound: 2,
        }),
      ],
      -2,
      3,
    );
    const state = resolvePlayerState({
      bootstrap: makeBootstrap([detail.event]),
      currentEvent: detail,
      lastResult: null,
      seenFlags: neverSeen,
      now: NOW,
    });
    expect(state.kind).toBe('cut-reveal-pending');
  });

  test('cut-reveal suppressed once seen → falls through to lower precedence', () => {
    const detail = makeDetail(
      { status: 'in_progress' },
      { nextRoundNumber: 3, roundsCompleted: 2, status: 'active' },
      {
        rounds: [70, 71, null, null],
        thruRound: 2,
        currentRoundHoleScores: [],
      },
      [
        makeLeaderboardEntry({
          competitorId: 'ai-1',
          isHuman: false,
          status: 'cut',
          rounds: [80, 82, null, null],
          thruRound: 2,
        }),
      ],
      -2,
      3,
    );
    const state = resolvePlayerState({
      bootstrap: makeBootstrap([detail.event]),
      currentEvent: detail,
      lastResult: null,
      seenFlags: alwaysSeen,
      now: NOW,
    });
    // Next candidate in precedence after cut-reveal is round-ready (player
    // hasn't teed R3 yet and is still active+qualified).
    expect(state.kind).toBe('round-ready');
  });

  test('missed-cut when player status cut and event still in_progress', () => {
    const detail = makeDetail(
      { status: 'in_progress' },
      { status: 'cut', roundsCompleted: 2, nextRoundNumber: 3 },
      {
        status: 'cut',
        rounds: [78, 79, null, null],
        thruRound: 2,
      },
      [],
      -2,
      3,
    );
    const state = resolvePlayerState({
      bootstrap: makeBootstrap([detail.event]),
      currentEvent: detail,
      lastResult: null,
      seenFlags: alwaysSeen, // skip cut reveal
      now: NOW,
    });
    expect(state.kind).toBe('missed-cut');
  });

  test('recap-pending when event completed and unseen', () => {
    const detail = makeDetail(
      { status: 'completed' },
      { status: 'completed', roundsCompleted: 4, nextRoundNumber: 5 },
      { rounds: [70, 71, 70, 72], thruRound: 4 },
    );
    const state = resolvePlayerState({
      bootstrap: makeBootstrap([detail.event]),
      currentEvent: detail,
      lastResult: null,
      seenFlags: neverSeen,
      now: NOW,
    });
    expect(state.kind).toBe('recap-pending');
  });

  test('precedence: cut-reveal wins over round-complete-between', () => {
    // Both conditions could be true: player done with R2 and field cut set.
    const detail = makeDetail(
      { status: 'in_progress' },
      { status: 'active', roundsCompleted: 2, nextRoundNumber: 3 },
      {
        rounds: [70, 71, null, null],
        thruRound: 2,
        currentRoundHoleScores: [],
      },
      [
        makeLeaderboardEntry({
          competitorId: 'ai-cut',
          isHuman: false,
          status: 'cut',
          rounds: [80, 82, null, null],
          thruRound: 2,
        }),
      ],
      -2,
      3,
    );
    const state = resolvePlayerState({
      bootstrap: makeBootstrap([detail.event]),
      currentEvent: detail,
      lastResult: null,
      seenFlags: neverSeen,
      now: NOW,
    });
    expect(state.kind).toBe('cut-reveal-pending');
  });

  test('precedence: recap-pending wins over between-events when event complete', () => {
    const detail = makeDetail(
      { status: 'completed' },
      { status: 'completed', roundsCompleted: 4, nextRoundNumber: 5 },
      { rounds: [70, 71, 70, 72], thruRound: 4 },
    );
    const future = makeEvent({
      id: 'evt-future',
      startsAt: '2026-04-25T14:00:00Z',
    });
    const state = resolvePlayerState({
      bootstrap: makeBootstrap([detail.event, future]),
      currentEvent: detail,
      lastResult: null,
      seenFlags: neverSeen,
      now: NOW,
    });
    expect(state.kind).toBe('recap-pending');
  });
});
