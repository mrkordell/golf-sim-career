import { and, asc, eq, inArray, ne, sql } from 'drizzle-orm';
import { readFile } from 'node:fs/promises';

import {
  adjustFieldForDifficulty,
  computeRevealedHoles as domainComputeRevealedHoles,
  computeStartedAtForTargetWallClock,
  defaultHolePars,
  distributeRoundToHoles,
  formatGsproSetupText,
  generateRoundSetup,
  pairField,
  simulateFieldRound as domainSimulateFieldRound,
  updateScoringStdev as domainUpdateScoringStdev,
  type Competitor as DomainCompetitor,
  type RoundSetup,
  type TeeBox as DomainTeeBox,
} from '@golf-sim/domain';
import type {
  BootstrapResponse,
  BriefingResponse,
  CareerStatus,
  CreateImport,
  Course,
  CurrentSeasonSummary,
  Event,
  EventDetail,
  EventResultsResponse,
  ImportListResponse,
  LeaderboardEntry,
  PlayerRoundScheduleEntry,
  PlayingPartner,
  RoundSubmission,
  StandingsEntry,
  StandingsResponse,
  Tour,
} from '@golf-sim/shared';

import { getDatabase } from './client';
import { competitorSeed, courseSeed, courseTeeBoxSeed, eventSeed, PLAYER_COMPETITOR_ID, PLAYER_NAME, seasonSeed, tourSeed } from './seed';
import { competitors, courseTeeBoxes, courses, eventEntries, eventRounds, events, imports, players, playerScoringHistory, rounds, seasonOutcomes, seasons, standingsSnapshots, tours } from './schema';
import type { CourseTeeBoxRecord, EventRoundRecord, PlayerRecord, PlayerScoringHistoryRecord } from './schema';
import {
  computeScoreDifferential,
  deriveInitialScoringMean,
  deriveInitialScoringStdev,
} from '@golf-sim/domain';
import type {
  CreatePlayerInput,
  Player,
  ScoringHistoryEntry,
  UpdatePlayerInput,
} from '@golf-sim/shared';

type EventStateRow = {
  competitorId: string;
  competitorName: string;
  isHuman: boolean;
  status: 'active' | 'cut' | 'completed';
  totalScoreToPar: number;
  totalStrokes: number;
  rounds: Array<number | null>;
  holeScoresByRound: Array<number[] | null>;
};

type PlayerQualification = {
  qualified: boolean;
  reason: string | null;
};

const pointsByPosition = [500, 300, 190, 135, 110, 100, 90, 85, 80, 75, 70, 66, 62, 58, 55, 52, 49, 46, 43, 40];
const purseShareByPosition = [0.18, 0.109, 0.069, 0.049, 0.041, 0.0363, 0.0338, 0.0313, 0.0293, 0.0273, 0.0253, 0.0238, 0.0223, 0.0208, 0.0198, 0.0188, 0.0178, 0.0168, 0.0158, 0.0148];

function toIsoString(value: Date) {
  return value.toISOString();
}

function mapTour(record: typeof tours.$inferSelect): Tour {
  return {
    id: record.id,
    name: record.name,
    slug: record.slug,
    level: record.level,
    defaultFieldSize: record.defaultFieldSize,
    defaultCutRule: record.defaultCutRule,
  };
}

function mapCourse(record: typeof courses.$inferSelect): Course {
  return {
    id: record.id,
    name: record.name,
    source: record.source,
    sourceUrl: record.sourceUrl,
    gsproCourseName: record.gsproCourseName,
    par: record.par,
    yardage: record.yardage,
    difficultyRating: record.difficultyRating,
  };
}

function mapEvent(record: typeof events.$inferSelect): Event {
  return {
    id: record.id,
    seasonId: record.seasonId,
    tourId: record.tourId,
    courseId: record.courseId,
    name: record.name,
    slug: record.slug,
    eventType: record.eventType,
    status: record.status as Event['status'],
    fieldSize: record.fieldSize,
    purse: record.purse,
    startsAt: toIsoString(record.startsAt),
    endsAt: toIsoString(record.endsAt),
    isMajor: record.isMajor,
    isElevated: record.isElevated,
    playerQualified: true,
    playerQualificationReason: null,
    conditionsLabel: record.conditionsLabel,
    conditionsModifier: Number(record.conditionsModifier),
  };
}

function getRoundsCompleted(row: EventStateRow) {
  let completed = 0;
  for (let i = 0; i < row.rounds.length; i += 1) {
    if (row.rounds[i] === null) continue;
    const holes = row.holeScoresByRound[i];
    // Rounds without holeScores (legacy) are treated as complete.
    if (!holes || holes.length === 0 || holes.length >= 18) {
      completed += 1;
    }
  }
  return completed;
}

function getCutlineScore(rows: EventStateRow[]) {
  const throughTwo = rows.filter((row) => getRoundsCompleted(row) >= 2);

  if (throughTwo.length < 2) {
    return null;
  }

  return throughTwo[Math.min(64, throughTwo.length - 1)]?.totalScoreToPar ?? null;
}

interface LeaderboardBuildContext {
  currentRound: number;
  holePars: number[];
  /** Map of competitorId → tee time slot for the current round. */
  teeTimeByCompetitorId: Map<string, string>;
  /** started_at for the current round's event_round row, or null if not started. */
  currentRoundStartedAt: Date | null;
  wallClock: Date;
  /**
   * Turn-based clock: the human player's posted hole count for the current
   * round. `null` if the player is not in the field. Used to derive every
   * competitor's thru-hole via tee-slot delta — see computeRevealedHoles.
   */
  playerThru: number | null;
  /** The human player's tee-time slot for the current round (e.g. "09:30"). */
  playerTeeTimeSlot: string | null;
  /**
   * True when the player has posted all 18 holes — the round is complete for
   * the human, so the rest of the field should finalize (snap to 18).
   */
  playerRoundComplete: boolean;
}

function buildLeaderboard(
  rows: EventStateRow[],
  ctx: LeaderboardBuildContext,
): LeaderboardEntry[] {
  const roundIdx = ctx.currentRound - 1;

  // Compute revealed-aware totals. For AI with a simulated current round,
  // only hide the unrevealed portion from today's to-par so the leaderboard
  // progresses naturally with wall-clock.
  const enriched = rows.map((row) => {
    const revealed = computeRevealedHoles(row, ctx);
    const scoreTodayToPar =
      revealed.length === 0
        ? null
        : revealed.reduce(
            (acc, score, i) => acc + (score - ctx.holePars[i]),
            0,
          );

    // Sum of completed prior rounds (1..currentRound-1).
    let priorToPar = 0;
    for (let i = 0; i < roundIdx; i += 1) {
      priorToPar += row.rounds[i] ?? 0;
    }
    const effectiveTotal = priorToPar + (scoreTodayToPar ?? 0);

    return { row, revealed, scoreTodayToPar, effectiveTotal };
  });

  // Re-sort by effective total so AI progression is visible.
  enriched.sort((a, b) => {
    if (a.effectiveTotal !== b.effectiveTotal) return a.effectiveTotal - b.effectiveTotal;
    return a.row.competitorName < b.row.competitorName ? -1 : 1;
  });

  return enriched.map(({ row, revealed, scoreTodayToPar, effectiveTotal }, index) => {
    const fullStored = row.holeScoresByRound[roundIdx] ?? [];
    return {
      competitorId: row.competitorId,
      competitorName: row.competitorName,
      isHuman: row.isHuman,
      position: index + 1,
      status: row.status,
      thruRound: getRoundsCompleted(row),
      todayScoreToPar: row.rounds[roundIdx],
      totalScoreToPar: effectiveTotal,
      totalStrokes: row.totalStrokes,
      rounds: row.rounds,
      thruHole: revealed.length,
      scoreTodayToPar,
      currentRoundHoleScores: revealed,
      currentRoundFullHoleScores: [...fullStored],
      currentRoundTeeTimeSlot: ctx.teeTimeByCompetitorId.get(row.competitorId) ?? null,
    };
  });
}

function computeRevealedHoles(
  row: EventStateRow,
  ctx: LeaderboardBuildContext,
): number[] {
  const roundIdx = ctx.currentRound - 1;
  const stored = row.holeScoresByRound[roundIdx];

  // Delegate to the pure domain helper. Keeping the adapter thin — the reveal
  // math + its edge cases live in `leaderboard-reveal.ts` where they're unit
  // tested in isolation.
  return domainComputeRevealedHoles(
    {
      competitorId: row.competitorId,
      isHuman: row.isHuman,
      storedHoleScores: stored ?? null,
    },
    {
      teeTimeByCompetitorId: ctx.teeTimeByCompetitorId,
      currentRoundStartedAt: ctx.currentRoundStartedAt,
      wallClock: ctx.wallClock,
      playerThru: ctx.playerThru,
      playerTeeTimeSlot: ctx.playerTeeTimeSlot,
      playerRoundComplete: ctx.playerRoundComplete,
    },
  );
}

function getAwardedPoints(position: number, eventType: string) {
  const basePoints = pointsByPosition[position - 1] ?? Math.max(5, 40 - position);
  const multiplier = eventType === 'major' ? 1.5 : eventType === 'elevated' ? 1.25 : 1;

  return Math.round(basePoints * multiplier);
}

function getAwardedEarnings(position: number, purse: number) {
  const share = purseShareByPosition[position - 1] ?? Math.max(0.0025, 0.0148 - (position - 20) * 0.0003);

  return Math.max(0, Math.round(purse * share));
}

function getTourTargetLine(tourId: string) {
  return tourId === 'pga-tour'
    ? {
        line: 125,
        description: 'Finish top 125 to retain your PGA Tour card.',
      }
    : {
        line: 30,
        description: 'Finish top 30 to earn a PGA Tour card.',
      };
}

async function getLatestPlayerOutcomeRecord() {
  const db = getDatabase();
  const [latestOutcome] = await db
    .select()
    .from(seasonOutcomes)
    .where(eq(seasonOutcomes.competitorId, PLAYER_COMPETITOR_ID))
    .orderBy(descSql('completed_at'))
    .limit(1);

  return latestOutcome ?? null;
}

async function getPlayerStandingPosition(seasonId: string, tourId: string) {
  const db = getDatabase();
  const [latestSnapshot] = await db
    .select({ eventId: standingsSnapshots.eventId })
    .from(standingsSnapshots)
    .where(and(eq(standingsSnapshots.seasonId, seasonId), eq(standingsSnapshots.tourId, tourId)))
    .orderBy(descSql('updated_at'))
    .limit(1);

  if (!latestSnapshot) {
    return null;
  }

  const [playerRow] = await db
    .select({ position: standingsSnapshots.position })
    .from(standingsSnapshots)
    .where(and(eq(standingsSnapshots.eventId, latestSnapshot.eventId), eq(standingsSnapshots.competitorId, PLAYER_COMPETITOR_ID)))
    .limit(1);

  return playerRow?.position ?? null;
}

async function getPlayerSeasonWinCount(seasonId: string) {
  const db = getDatabase();
  const [row] = await db
    .select({ wins: sql<number>`count(${eventEntries.id})` })
    .from(eventEntries)
    .innerJoin(events, eq(events.id, eventEntries.eventId))
    .where(and(eq(eventEntries.competitorId, PLAYER_COMPETITOR_ID), eq(events.seasonId, seasonId), eq(eventEntries.finishPosition, 1)));

  return Number(row?.wins ?? 0);
}

type QualificationContext = {
  latestOutcome: Awaited<ReturnType<typeof getLatestPlayerOutcomeRecord>>;
  standingPositionByTour: Map<string, number | null>;
  seasonWins: number;
};

async function buildQualificationContext(seasonId: string, tourIds: string[]): Promise<QualificationContext> {
  const uniqueTourIds = Array.from(new Set(tourIds));
  const [latestOutcome, seasonWins, ...positions] = await Promise.all([
    getLatestPlayerOutcomeRecord(),
    getPlayerSeasonWinCount(seasonId),
    ...uniqueTourIds.map((tourId) => getPlayerStandingPosition(seasonId, tourId)),
  ]);

  const standingPositionByTour = new Map<string, number | null>();
  uniqueTourIds.forEach((tourId, index) => {
    standingPositionByTour.set(tourId, positions[index] ?? null);
  });

  return { latestOutcome, standingPositionByTour, seasonWins };
}

function qualifyWithContext(
  eventRecord: typeof events.$inferSelect,
  ctx: QualificationContext,
): PlayerQualification {
  const { latestOutcome, seasonWins } = ctx;
  const standingPosition = ctx.standingPositionByTour.get(eventRecord.tourId) ?? null;

  if (eventRecord.tourId === 'korn-ferry-tour') {
    return { qualified: true, reason: 'Qualified via Korn Ferry Tour status.' };
  }

  if (eventRecord.eventType === 'playoff') {
    const playoffLine = eventRecord.fieldSize <= 30 ? 30 : 70;
    if (standingPosition !== null && standingPosition <= playoffLine) {
      return { qualified: true, reason: `Qualified via top ${standingPosition} PGA Tour standing for the top-${playoffLine} playoff field.` };
    }
    return { qualified: false, reason: `Need to be inside the top ${playoffLine} of the PGA Tour standings to qualify for this playoff event.` };
  }

  if (eventRecord.isMajor) {
    if (seasonWins > 0) return { qualified: true, reason: 'Qualified via a season victory.' };
    if (standingPosition !== null && standingPosition <= 50) {
      return { qualified: true, reason: `Qualified via top ${standingPosition} PGA Tour standing.` };
    }
    if (latestOutcome?.nextTourId === 'pga-tour') {
      return { qualified: true, reason: 'Qualified via PGA Tour status and sponsor invite.' };
    }
    return { qualified: false, reason: 'Not currently qualified for the major field.' };
  }

  if (eventRecord.isElevated) {
    if (standingPosition !== null && standingPosition <= 50) {
      return { qualified: true, reason: `Qualified via top ${standingPosition} PGA Tour standing.` };
    }
    if (latestOutcome?.nextTourId === 'pga-tour') {
      return { qualified: true, reason: 'Qualified via PGA Tour card.' };
    }
    return { qualified: false, reason: 'Need PGA Tour status or stronger season standing to enter this event.' };
  }

  if (eventRecord.tourId === 'pga-tour') {
    if (latestOutcome?.nextTourId === 'pga-tour') {
      return { qualified: true, reason: 'Qualified via PGA Tour card.' };
    }
    if (standingPosition !== null) {
      return { qualified: true, reason: `Qualified via current PGA Tour standing of ${standingPosition}.` };
    }
    return { qualified: false, reason: 'Not currently qualified for the PGA Tour field.' };
  }

  return { qualified: true, reason: 'Qualified for the field.' };
}

async function getPlayerQualification(eventRecord: typeof events.$inferSelect): Promise<PlayerQualification> {
  const latestOutcome = await getLatestPlayerOutcomeRecord();
  const standingPosition = await getPlayerStandingPosition(eventRecord.seasonId, eventRecord.tourId);
  const seasonWins = await getPlayerSeasonWinCount(eventRecord.seasonId);

  if (eventRecord.tourId === 'korn-ferry-tour') {
    return {
      qualified: true,
      reason: 'Qualified via Korn Ferry Tour status.',
    };
  }

  if (eventRecord.eventType === 'playoff') {
    const playoffLine = eventRecord.fieldSize <= 30 ? 30 : 70;

    if (standingPosition !== null && standingPosition <= playoffLine) {
      return {
        qualified: true,
        reason: `Qualified via top ${standingPosition} PGA Tour standing for the top-${playoffLine} playoff field.`,
      };
    }

    return {
      qualified: false,
      reason: `Need to be inside the top ${playoffLine} of the PGA Tour standings to qualify for this playoff event.`,
    };
  }

  if (eventRecord.isMajor) {
    if (seasonWins > 0) {
      return {
        qualified: true,
        reason: 'Qualified via a season victory.',
      };
    }

    if (standingPosition !== null && standingPosition <= 50) {
      return {
        qualified: true,
        reason: `Qualified via top ${standingPosition} PGA Tour standing.`,
      };
    }

    if (latestOutcome?.nextTourId === 'pga-tour') {
      return {
        qualified: true,
        reason: 'Qualified via PGA Tour status and sponsor invite.',
      };
    }

    return {
      qualified: false,
      reason: 'Not currently qualified for the major field.',
    };
  }

  if (eventRecord.isElevated) {
    if (standingPosition !== null && standingPosition <= 50) {
      return {
        qualified: true,
        reason: `Qualified via top ${standingPosition} PGA Tour standing.`,
      };
    }

    if (latestOutcome?.nextTourId === 'pga-tour') {
      return {
        qualified: true,
        reason: 'Qualified via PGA Tour card.',
      };
    }

    return {
      qualified: false,
      reason: 'Need PGA Tour status or stronger season standing to enter this event.',
    };
  }

  if (eventRecord.tourId === 'pga-tour') {
    if (latestOutcome?.nextTourId === 'pga-tour') {
      return {
        qualified: true,
        reason: 'Qualified via PGA Tour card.',
      };
    }

    if (standingPosition !== null) {
      return {
        qualified: true,
        reason: `Qualified via current PGA Tour standing of ${standingPosition}.`,
      };
    }

    return {
      qualified: false,
      reason: 'Not currently qualified for the PGA Tour field.',
    };
  }

  return {
    qualified: true,
    reason: 'Qualified for the field.',
  };
}

async function mapEventWithQualification(record: typeof events.$inferSelect): Promise<Event> {
  const event = mapEvent(record);
  const qualification = await getPlayerQualification(record);

  return {
    ...event,
    playerQualified: qualification.qualified,
    playerQualificationReason: qualification.reason,
  };
}

function getSeasonOutcomeForPosition(tourId: string, position: number) {
  if (tourId === 'pga-tour') {
    if (position <= 125) {
      return {
        outcomeType: 'retained_card' as const,
        nextTourId: 'pga-tour',
      };
    }

    return {
      outcomeType: 'relegated' as const,
      nextTourId: 'korn-ferry-tour',
    };
  }

  if (position <= 30) {
    return {
      outcomeType: 'promoted' as const,
      nextTourId: 'pga-tour',
    };
  }

  return {
    outcomeType: 'retained_status' as const,
    nextTourId: 'korn-ferry-tour',
  };
}

// Seeding is expensive (many rows, upserts). It only needs to run once per
// process boot — `initializeDatabase` invokes it from the Fastify onReady hook.
// All other read paths formerly called `seedBaseData()` on every request which
// turned into ~80 sequential UPSERT round-trips per endpoint hit.
let seedBaseDataPromise: Promise<void> | null = null;

async function seedBaseData() {
  if (seedBaseDataPromise) {
    return seedBaseDataPromise;
  }

  seedBaseDataPromise = (async () => {
    const db = getDatabase();

    await Promise.all([
      db.insert(tours).values(tourSeed).onConflictDoNothing(),
      db.insert(seasons).values(seasonSeed).onConflictDoNothing(),
      db.insert(courses).values(courseSeed).onConflictDoNothing(),
      db.insert(events).values(eventSeed).onConflictDoNothing(),
    ]);

    if (courseTeeBoxSeed.length > 0) {
      await db
        .insert(courseTeeBoxes)
        .values(
          courseTeeBoxSeed.map((teeBox) => ({
            courseId: teeBox.courseId,
            name: teeBox.name,
            yardage: teeBox.yardage,
            rating: teeBox.rating,
            slope: teeBox.slope,
            par: teeBox.par,
            holePars: teeBox.holePars,
          })),
        )
        .onConflictDoNothing();
    }

    if (competitorSeed.length > 0) {
      // Bulk upsert in a single round-trip instead of one query per row.
      await db
        .insert(competitors)
        .values(competitorSeed)
        .onConflictDoUpdate({
          target: competitors.id,
          set: {
            name: sql`excluded.name`,
            type: sql`excluded.type`,
            tourLevel: sql`excluded.tour_level`,
            baseSkill: sql`excluded.base_skill`,
            consistency: sql`excluded.consistency`,
            form: sql`excluded.form`,
            isActive: sql`excluded.is_active`,
          },
        });
    }
  })().catch((error) => {
    seedBaseDataPromise = null;
    throw error;
  });

  return seedBaseDataPromise;
}

function mapImportRecord(record: typeof imports.$inferSelect) {
  return {
    id: record.id,
    source: record.source as 'gspro_csv' | 'gspro_scorecard_image' | 'manual_file',
    fileName: record.fileName,
    storedPath: record.storedPath,
    mimeType: record.mimeType,
    fileSize: record.fileSize,
    status: record.status as 'uploaded' | 'needs_review' | 'parsed' | 'failed',
    parsedSummary: record.parsedSummary,
    notes: record.notes,
    createdAt: toIsoString(record.createdAt),
    parsedAt: record.parsedAt ? toIsoString(record.parsedAt) : null,
  };
}

async function getImportRecord(importId: string) {
  const db = getDatabase();
  const [record] = await db.select().from(imports).where(eq(imports.id, importId)).limit(1);

  if (!record) {
    throw new Error(`Import not found for id ${importId}`);
  }

  return record;
}

async function parseCsvImport(record: typeof imports.$inferSelect) {
  if (!record.storedPath) {
    throw new Error('Import does not have a stored file path.');
  }

  const csv = await readFile(record.storedPath, 'utf8');
  const rows = csv
    .split(/\r?\n/)
    .map((row) => row.trim())
    .filter((row) => row.length > 0);

  if (rows.length < 2) {
    throw new Error('CSV import does not contain enough rows to parse.');
  }

  const headers = rows[0].split(',').map((value) => value.trim()).filter((value) => value.length > 0);
  const dataRowCount = Math.max(rows.length - 1, 0);

  return {
    parsedSummary: `Parsed CSV with ${dataRowCount} data rows and ${headers.length} columns.`,
    notes: `Headers: ${headers.slice(0, 8).join(', ')}`,
  };
}

function parseScorecardImageImport(): never {
  throw new Error('OCR engine unavailable on this server. Install tesseract to process scorecard images.');
}

function getFieldCompetitorIdsForEvent(eventRecord: typeof events.$inferSelect, playerQualified: boolean) {
  const simulatedCompetitors = competitorSeed
    .filter((competitor) => competitor.type === 'simulated')
    .sort((left, right) => left.tourLevel - right.tourLevel || right.baseSkill - left.baseSkill);

  const preferredCompetitors = simulatedCompetitors.filter((competitor) => {
    if (eventRecord.isMajor) {
      return competitor.tourLevel <= 1;
    }

    if (eventRecord.isElevated || eventRecord.tourId === 'pga-tour') {
      return competitor.tourLevel <= 1;
    }

    return competitor.tourLevel <= 2;
  });

  const fallbackCompetitors = simulatedCompetitors.filter(
    (competitor) => !preferredCompetitors.some((preferred) => preferred.id === competitor.id),
  );
  const fieldSlots = Math.max(eventRecord.fieldSize - (playerQualified ? 1 : 0), 20);
  const field = [...preferredCompetitors, ...fallbackCompetitors].slice(0, fieldSlots);

  return playerQualified ? [PLAYER_COMPETITOR_ID, ...field.map((competitor) => competitor.id)] : field.map((competitor) => competitor.id);
}

async function getEventRecord(eventId: string) {
  const db = getDatabase();
  const [eventRecord] = await db.select().from(events).where(eq(events.id, eventId)).limit(1);

  if (!eventRecord) {
    throw new Error(`Event not found for id ${eventId}`);
  }

  return eventRecord;
}

async function ensureEventInitialized(eventId: string) {
  await seedBaseData();

  const db = getDatabase();
  const eventRecord = await getEventRecord(eventId);
  const existingEntries = await db
    .select({ competitorId: eventEntries.competitorId })
    .from(eventEntries)
    .where(eq(eventEntries.eventId, eventId));
  const qualification = await getPlayerQualification(eventRecord);

  if (existingEntries.length > 0) {
    const playerAlreadySeeded = existingEntries.some((entry) => entry.competitorId === PLAYER_COMPETITOR_ID);

    if (qualification.qualified && !playerAlreadySeeded) {
      await db.insert(eventEntries).values({
        id: `${eventId}-${PLAYER_COMPETITOR_ID}`,
        eventId,
        competitorId: PLAYER_COMPETITOR_ID,
        isHuman: true,
        status: 'active',
        startPosition: null,
        finishPosition: null,
        totalScoreToPar: 0,
        earnings: 0,
        pointsAwarded: 0,
      }).onConflictDoNothing();
    }

    return eventRecord;
  }

  const competitorIds = getFieldCompetitorIdsForEvent(eventRecord, qualification.qualified);
  const seededEntries = competitorIds.map((competitorId) => ({
    id: `${eventId}-${competitorId}`,
    eventId,
    competitorId,
    isHuman: competitorId === PLAYER_COMPETITOR_ID,
    status: 'active' as const,
    startPosition: null,
    finishPosition: null,
    totalScoreToPar: 0,
    earnings: 0,
    pointsAwarded: 0,
  }));

  await db.insert(eventEntries).values(seededEntries).onConflictDoNothing();

  return eventRecord;
}

async function getCourseRecord(courseId: string) {
  const db = getDatabase();
  const [courseRecord] = await db.select().from(courses).where(eq(courses.id, courseId)).limit(1);

  if (!courseRecord) {
    throw new Error(`Course not found for id ${courseId}`);
  }

  return courseRecord;
}

async function getPlayerEntry(eventId: string) {
  const db = getDatabase();
  const [playerEntry] = await db
    .select()
    .from(eventEntries)
    .where(and(eq(eventEntries.eventId, eventId), eq(eventEntries.competitorId, PLAYER_COMPETITOR_ID)))
    .limit(1);

  if (!playerEntry) {
    throw new Error('Player entry missing from event state.');
  }

  return playerEntry;
}

async function backfillMissingHoleScores(
  eventRecord: typeof events.$inferSelect,
): Promise<void> {
  const db = getDatabase();
  const rowsMissing = await db
    .select({
      eventEntryId: rounds.eventEntryId,
      roundNumber: rounds.roundNumber,
      strokes: rounds.strokes,
      competitorId: eventEntries.competitorId,
    })
    .from(rounds)
    .innerJoin(eventEntries, eq(eventEntries.id, rounds.eventEntryId))
    .where(and(eq(rounds.eventId, eventRecord.id), sql`${rounds.holeScores} is null`));

  if (rowsMissing.length === 0) return;

  const teeBox = await getDefaultTeeBoxForCourse(eventRecord.courseId);
  if (!teeBox) return;
  const holePars = getTeeBoxHolePars(teeBox);

  for (const row of rowsMissing) {
    const holeScores = distributeRoundToHoles({
      totalStrokes: row.strokes,
      holePars,
      seed: `${eventRecord.simulationSeed || eventRecord.id}:${row.roundNumber}:${row.competitorId}`,
      skillRating: 0,
    });
    await db
      .update(rounds)
      .set({ holeScores })
      .where(
        and(
          eq(rounds.eventEntryId, row.eventEntryId),
          eq(rounds.roundNumber, row.roundNumber),
        ),
      );
  }
}

async function getLeaderboardRows(eventId: string): Promise<EventStateRow[]> {
  const db = getDatabase();
  const roundRows = await db
    .select({
      eventEntryId: rounds.eventEntryId,
      roundNumber: rounds.roundNumber,
      scoreToPar: rounds.scoreToPar,
      holeScores: rounds.holeScores,
    })
    .from(rounds)
    .where(eq(rounds.eventId, eventId));

  const roundMap = new Map<string, Array<number | null>>();
  const holeMap = new Map<string, Array<number[] | null>>();

  for (const roundRow of roundRows) {
    const holesArr = Array.isArray(roundRow.holeScores)
      ? (roundRow.holeScores as unknown as number[])
      : null;
    const isPartial = holesArr !== null && holesArr.length > 0 && holesArr.length < 18;

    const existing = roundMap.get(roundRow.eventEntryId) ?? [null, null, null, null];
    existing[roundRow.roundNumber - 1] = isPartial ? null : roundRow.scoreToPar;
    roundMap.set(roundRow.eventEntryId, existing);

    const holes = holeMap.get(roundRow.eventEntryId) ?? [null, null, null, null];
    holes[roundRow.roundNumber - 1] = holesArr;
    holeMap.set(roundRow.eventEntryId, holes);
  }

  const entries = await db
    .select({
      competitorId: competitors.id,
      competitorName: competitors.name,
      isHuman: eventEntries.isHuman,
      status: eventEntries.status,
      totalScoreToPar: eventEntries.totalScoreToPar,
      totalStrokes: sql<number>`coalesce(sum(case
        when ${rounds.holeScores} is not null and jsonb_array_length(${rounds.holeScores}) < 18 then 0
        else ${rounds.strokes}
      end), 0)`,
      eventEntryId: eventEntries.id,
    })
    .from(eventEntries)
    .innerJoin(competitors, eq(competitors.id, eventEntries.competitorId))
    .leftJoin(rounds, eq(rounds.eventEntryId, eventEntries.id))
    .where(eq(eventEntries.eventId, eventId))
    .groupBy(eventEntries.id, competitors.id)
    .orderBy(asc(eventEntries.totalScoreToPar), asc(competitors.name));

  return entries.map((entry) => ({
    competitorId: entry.competitorId,
    competitorName: entry.competitorName,
    isHuman: entry.isHuman,
    status: entry.status as EventStateRow['status'],
    totalScoreToPar: entry.totalScoreToPar,
    totalStrokes: Number(entry.totalStrokes),
    rounds: roundMap.get(entry.eventEntryId) ?? [null, null, null, null],
    holeScoresByRound: holeMap.get(entry.eventEntryId) ?? [null, null, null, null],
  }));
}

async function updateEntryTotals(eventEntryId: string) {
  const db = getDatabase();
  // Exclude partial rounds (hole_scores not null and jsonb length < 18).
  const [totals] = await db
    .select({
      totalScoreToPar: sql<number>`coalesce(sum(case
        when ${rounds.holeScores} is not null and jsonb_array_length(${rounds.holeScores}) < 18 then 0
        else ${rounds.scoreToPar}
      end), 0)`,
    })
    .from(rounds)
    .where(eq(rounds.eventEntryId, eventEntryId));

  await db
    .update(eventEntries)
    .set({
      totalScoreToPar: Number(totals?.totalScoreToPar ?? 0),
    })
    .where(eq(eventEntries.id, eventEntryId));
}

async function ensureEventSimulationSeed(
  eventRecord: typeof events.$inferSelect,
): Promise<typeof events.$inferSelect> {
  if (eventRecord.simulationSeed && eventRecord.simulationSeed.length > 0) {
    return eventRecord;
  }

  const db = getDatabase();
  const generated = `${eventRecord.id}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

  await db
    .update(events)
    .set({ simulationSeed: generated })
    .where(eq(events.id, eventRecord.id));

  return { ...eventRecord, simulationSeed: generated };
}

async function getPlayerDifficultyPreference(): Promise<'grinder' | 'contender' | 'legend'> {
  const db = getDatabase();
  const [row] = await db.select({ pref: players.difficultyPreference }).from(players).limit(1);

  if (!row) return 'grinder';

  const pref = row.pref;
  if (pref === 'contender' || pref === 'legend') return pref;
  return 'grinder';
}

async function simulateFieldRoundForEvent(
  eventRecord: typeof events.$inferSelect,
  roundNumber: number,
) {
  const db = getDatabase();
  const withSeed = await ensureEventSimulationSeed(eventRecord);
  const teeBox = await getDefaultTeeBoxForCourse(withSeed.courseId);

  if (!teeBox) {
    throw new Error(`No tee box available for course ${withSeed.courseId}`);
  }

  const domainTeeBox: DomainTeeBox = {
    rating: teeBox.rating,
    slope: teeBox.slope,
    par: teeBox.par,
  };

  const entries = await db
    .select({
      eventEntryId: eventEntries.id,
      competitorId: eventEntries.competitorId,
      isHuman: eventEntries.isHuman,
      status: eventEntries.status,
      skillRating: competitors.skillRating,
      variance: competitors.variance,
      form: competitors.form,
    })
    .from(eventEntries)
    .innerJoin(competitors, eq(competitors.id, eventEntries.competitorId))
    .where(eq(eventEntries.eventId, withSeed.id));

  const existingRoundRows = await db
    .select({ eventEntryId: rounds.eventEntryId })
    .from(rounds)
    .where(and(eq(rounds.eventId, withSeed.id), eq(rounds.roundNumber, roundNumber)));

  const existingRoundEntryIds = new Set(existingRoundRows.map((row) => row.eventEntryId));

  // Build the full field for domain simulation.
  const fullField: DomainCompetitor[] = entries.map((entry) => ({
    id: entry.competitorId,
    skillRating: Number(entry.skillRating),
    variance: Number(entry.variance),
    form: Number(entry.form),
  }));

  const difficulty = await getPlayerDifficultyPreference();
  const adjusted = adjustFieldForDifficulty(fullField, difficulty);

  // Determine exclusions: humans, players already cut, and anyone who
  // already has a round N posted.
  const excludeIds = entries
    .filter(
      (entry) =>
        entry.isHuman ||
        entry.status === 'cut' ||
        existingRoundEntryIds.has(entry.eventEntryId),
    )
    .map((entry) => entry.competitorId);

  const simResults = domainSimulateFieldRound(
    adjusted,
    domainTeeBox,
    Number(withSeed.conditionsModifier),
    withSeed.simulationSeed,
    roundNumber,
    excludeIds,
  );

  if (simResults.length === 0) {
    return;
  }

  const entryIdByCompetitorId = new Map(entries.map((e) => [e.competitorId, e.eventEntryId]));
  const skillByCompetitorId = new Map(
    entries.map((e) => [e.competitorId, Number(e.skillRating)]),
  );
  const holeParsForRound = getTeeBoxHolePars(teeBox);
  const newRoundRows = simResults
    .map((result) => {
      const eventEntryId = entryIdByCompetitorId.get(result.competitorId);
      if (!eventEntryId) return null;
      const holeScores = distributeRoundToHoles({
        totalStrokes: result.strokes,
        holePars: holeParsForRound,
        seed: `${withSeed.simulationSeed}:${roundNumber}:${result.competitorId}`,
        skillRating: skillByCompetitorId.get(result.competitorId) ?? 0,
      });
      return {
        eventId: withSeed.id,
        eventEntryId,
        roundNumber,
        strokes: result.strokes,
        scoreToPar: result.strokes - teeBox.par,
        holeScores,
        sourceType: 'simulation',
        sourceReference: null,
        source: 'simulated',
        completedAt: new Date(),
      };
    })
    .filter((row): row is NonNullable<typeof row> => row !== null);

  if (newRoundRows.length === 0) return;

  await db.insert(rounds).values(newRoundRows).onConflictDoNothing();

  for (const roundRow of newRoundRows) {
    await updateEntryTotals(roundRow.eventEntryId);
  }
}

async function applyCutIfNeeded(eventId: string) {
  const db = getDatabase();
  const rows = await getLeaderboardRows(eventId);
  const cutlineScore = getCutlineScore(rows);

  if (cutlineScore === null) {
    return;
  }

  const cutCompetitorIds = rows
    .filter((row) => getRoundsCompleted(row) >= 2 && row.totalScoreToPar > cutlineScore)
    .map((row) => row.competitorId);

  await db.update(eventEntries).set({ status: 'active' }).where(and(eq(eventEntries.eventId, eventId), ne(eventEntries.status, 'completed')));

  if (cutCompetitorIds.length > 0) {
    await db
      .update(eventEntries)
      .set({ status: 'cut' })
      .where(and(eq(eventEntries.eventId, eventId), inArray(eventEntries.competitorId, cutCompetitorIds)));
  }

  // Regenerate weekend pairings against the post-cut leaderboard so R3/R4
  // briefings reflect the cut.
  await regenerateWeekendPairings(eventId);
}

async function persistStandingsSnapshot(eventRecord: typeof events.$inferSelect) {
  const db = getDatabase();
  const standingsRows = await db
    .select({
      competitorId: competitors.id,
      competitorName: competitors.name,
      isHuman: eventEntries.isHuman,
      eventsPlayed: sql<number>`count(${eventEntries.id})`,
      cutsMade: sql<number>`sum(case when ${eventEntries.status} <> 'cut' then 1 else 0 end)`,
      wins: sql<number>`sum(case when ${eventEntries.finishPosition} = 1 then 1 else 0 end)`,
      top10s: sql<number>`sum(case when ${eventEntries.finishPosition} <= 10 then 1 else 0 end)`,
      points: sql<number>`coalesce(sum(${eventEntries.pointsAwarded}), 0)`,
      earnings: sql<number>`coalesce(sum(${eventEntries.earnings}), 0)`,
    })
    .from(eventEntries)
    .innerJoin(events, eq(events.id, eventEntries.eventId))
    .innerJoin(competitors, eq(competitors.id, eventEntries.competitorId))
    .where(and(eq(events.seasonId, eventRecord.seasonId), eq(events.tourId, eventRecord.tourId), eq(events.status, 'completed')))
    .groupBy(competitors.id, competitors.name, eventEntries.isHuman)
    .orderBy(descSql('coalesce(sum(event_entries.points_awarded), 0)'), descSql('coalesce(sum(event_entries.earnings), 0)'), asc(competitors.name));

  await db.delete(standingsSnapshots).where(eq(standingsSnapshots.eventId, eventRecord.id));

  if (standingsRows.length === 0) {
    return;
  }

  const updatedAt = new Date();

  await db.insert(standingsSnapshots).values(
    standingsRows.map((row, index) => ({
      id: `${eventRecord.id}-${row.competitorId}`,
      seasonId: eventRecord.seasonId,
      tourId: eventRecord.tourId,
      eventId: eventRecord.id,
      competitorId: row.competitorId,
      position: index + 1,
      eventsPlayed: Number(row.eventsPlayed),
      cutsMade: Number(row.cutsMade),
      wins: Number(row.wins),
      top10s: Number(row.top10s),
      points: Number(row.points),
      earnings: Number(row.earnings),
      updatedAt,
    })),
  );
}

async function finalizeTourSeasonIfComplete(eventRecord: typeof events.$inferSelect) {
  const db = getDatabase();
  const tourEvents = await db
    .select({ id: events.id, status: events.status })
    .from(events)
    .where(and(eq(events.seasonId, eventRecord.seasonId), eq(events.tourId, eventRecord.tourId)))
    .orderBy(asc(events.startsAt));

  if (tourEvents.length === 0 || tourEvents.some((event) => event.status !== 'completed')) {
    return;
  }

  const [existingOutcome] = await db
    .select({ id: seasonOutcomes.id })
    .from(seasonOutcomes)
    .where(and(eq(seasonOutcomes.seasonId, eventRecord.seasonId), eq(seasonOutcomes.tourId, eventRecord.tourId)))
    .limit(1);

  if (existingOutcome) {
    return;
  }

  const [latestSnapshotEvent] = await db
    .select({ eventId: standingsSnapshots.eventId, updatedAt: standingsSnapshots.updatedAt })
    .from(standingsSnapshots)
    .where(and(eq(standingsSnapshots.seasonId, eventRecord.seasonId), eq(standingsSnapshots.tourId, eventRecord.tourId)))
    .orderBy(descSql('updated_at'))
    .limit(1);

  if (!latestSnapshotEvent) {
    return;
  }

  const snapshotRows = await db
    .select({
      competitorId: seasonOutcomes.competitorId,
    })
    .from(seasonOutcomes)
    .where(and(eq(seasonOutcomes.seasonId, eventRecord.seasonId), eq(seasonOutcomes.tourId, eventRecord.tourId)))
    .limit(1);

  if (snapshotRows.length > 0) {
    return;
  }

  const finalRows = await db
    .select({
      competitorId: standingsSnapshots.competitorId,
      position: standingsSnapshots.position,
      points: standingsSnapshots.points,
      earnings: standingsSnapshots.earnings,
    })
    .from(standingsSnapshots)
    .where(eq(standingsSnapshots.eventId, latestSnapshotEvent.eventId))
    .orderBy(asc(standingsSnapshots.position));

  if (finalRows.length === 0) {
    return;
  }

  const completedAt = new Date();

  await db.insert(seasonOutcomes).values(
    finalRows.map((row) => {
      const outcome = getSeasonOutcomeForPosition(eventRecord.tourId, row.position);

      return {
        id: `${eventRecord.seasonId}-${eventRecord.tourId}-${row.competitorId}`,
        seasonId: eventRecord.seasonId,
        tourId: eventRecord.tourId,
        competitorId: row.competitorId,
        finalPosition: row.position,
        totalPoints: row.points,
        totalEarnings: row.earnings,
        outcomeType: outcome.outcomeType,
        nextTourId: outcome.nextTourId,
        completedAt,
      };
    }),
  );

  const [remainingOpenEvent] = await db
    .select({ id: events.id })
    .from(events)
    .where(and(eq(events.seasonId, eventRecord.seasonId), ne(events.status, 'completed')))
    .limit(1);

  if (!remainingOpenEvent) {
    await db.update(seasons).set({ status: 'completed' }).where(eq(seasons.id, eventRecord.seasonId));
  }
}

function descSql(expression: string) {
  return sql.raw(`${expression} desc`);
}

async function finalizeEventIfComplete(eventRecord: typeof events.$inferSelect) {
  const db = getDatabase();
  const playerEntry = await getPlayerEntry(eventRecord.id);

  if (playerEntry.status === 'active') {
    return;
  }

  const [eventStatus] = await db.select({ status: events.status }).from(events).where(eq(events.id, eventRecord.id)).limit(1);

  if (eventStatus?.status === 'completed') {
    return;
  }

  for (let roundNumber = 1; roundNumber <= 4; roundNumber += 1) {
    await simulateFieldRoundForEvent(eventRecord, roundNumber);

    if (roundNumber >= 2) {
      await applyCutIfNeeded(eventRecord.id);
    }
  }

  const rows = await getLeaderboardRows(eventRecord.id);

  for (const [index, row] of rows.entries()) {
    const finishPosition = index + 1;
    const earnings = getAwardedEarnings(finishPosition, eventRecord.purse);
    const pointsAwarded = getAwardedPoints(finishPosition, eventRecord.eventType);
    const nextStatus = row.status === 'cut' ? 'cut' : 'completed';

    await db
      .update(eventEntries)
      .set({
        finishPosition,
        status: nextStatus,
        earnings,
        pointsAwarded,
      })
      .where(and(eq(eventEntries.eventId, eventRecord.id), eq(eventEntries.competitorId, row.competitorId)));
  }

  await db.update(events).set({ status: 'completed' }).where(eq(events.id, eventRecord.id));
  await persistStandingsSnapshot(eventRecord);
  await finalizeTourSeasonIfComplete(eventRecord);
}

async function reconcileEventCompletion(eventRecord: typeof events.$inferSelect) {
  if (eventRecord.status === 'completed') {
    return eventRecord;
  }

  const db = getDatabase();
  const [playerEntry] = await db
    .select({ status: eventEntries.status })
    .from(eventEntries)
    .where(and(eq(eventEntries.eventId, eventRecord.id), eq(eventEntries.competitorId, PLAYER_COMPETITOR_ID)))
    .limit(1);

  // If the player isn't in the field yet, or is still active, no finalization
  // will happen — skip the extra SELECT and return the record we already have.
  if (!playerEntry || playerEntry.status === 'active') {
    return eventRecord;
  }

  await finalizeEventIfComplete(eventRecord);
  return getEventRecord(eventRecord.id);
}

export async function initializeDatabase() {
  await seedBaseData();
}

export async function listTours(): Promise<Tour[]> {
  await seedBaseData();
  const db = getDatabase();
  const rows = await db.select().from(tours).orderBy(asc(tours.level));

  return rows.map(mapTour);
}

export async function getActiveSeason() {
  await seedBaseData();
  const db = getDatabase();
  const [seasonRecord] = await db.select().from(seasons).where(eq(seasons.status, 'active')).limit(1);

  if (!seasonRecord) {
    throw new Error('Active season not found.');
  }

  return seasonRecord;
}

export async function listCourses(): Promise<Course[]> {
  await seedBaseData();
  const db = getDatabase();
  const rows = await db.select().from(courses).orderBy(asc(courses.name));

  return rows.map(mapCourse);
}

export async function listSeasonEvents(seasonId: string): Promise<Event[]> {
  await seedBaseData();
  const db = getDatabase();
  const rows = await db.select().from(events).where(eq(events.seasonId, seasonId)).orderBy(asc(events.startsAt));

  // Reconciliation only mutates events whose player entry is non-active, which
  // is rare. Run them in parallel and batch a single qualification context
  // across the whole schedule rather than 3 queries per event.
  const reconciledRows = await Promise.all(rows.map((row) => reconcileEventCompletion(row)));
  const tourIds = reconciledRows.map((row) => row.tourId);
  const ctx = await buildQualificationContext(seasonId, tourIds);

  return reconciledRows.map((row) => {
    const event = mapEvent(row);
    const qualification = qualifyWithContext(row, ctx);
    return {
      ...event,
      playerQualified: qualification.qualified,
      playerQualificationReason: qualification.reason,
    };
  });
}

async function getNextSeasonEvent(seasonId: string) {
  const db = getDatabase();
  const rows = await db.select().from(events).where(eq(events.seasonId, seasonId)).orderBy(asc(events.startsAt));

  // Fast path: if there's already a non-completed event in the persisted data,
  // we don't need to reconcile earlier ones (they already hold completed
  // status if a finalization happened). This avoids scanning the entire
  // schedule on every call.
  const firstOpen = rows.find((row) => row.status !== 'completed');
  if (firstOpen) {
    return reconcileEventCompletion(firstOpen);
  }

  const [lastEvent] = await db.select().from(events).where(eq(events.seasonId, seasonId)).orderBy(asc(events.startsAt)).limit(1);

  if (!lastEvent) {
    throw new Error('Seed data must include at least one event.');
  }

  return lastEvent;
}

export async function getCurrentSeasonSummary(): Promise<CurrentSeasonSummary> {
  const seasonRecord = await getActiveSeason();
  const [nextEvent, tourRows] = await Promise.all([
    getNextSeasonEvent(seasonRecord.id),
    listTours(),
  ]);
  const activeTour = tourRows.find((tour) => tour.id === nextEvent.tourId) ?? tourRows[0];

  if (!activeTour) {
    throw new Error('Seed data must include a valid tour.');
  }

  return {
    seasonId: seasonRecord.id,
    year: seasonRecord.year,
    activeTourId: activeTour.id,
    activeTourName: activeTour.name,
    nextEventId: nextEvent.id,
    nextEventName: nextEvent.name,
    nextEventStartsAt: toIsoString(nextEvent.startsAt),
  };
}

export async function getBootstrapData(): Promise<BootstrapResponse> {
  const seasonRecord = await getActiveSeason();

  // Fire all independent reads in parallel. Previously these awaited
  // sequentially and each one re-ran seedBaseData, which dominated the
  // cold-dashboard request time.
  const [tours, currentSeason, schedule, courses, player] = await Promise.all([
    listTours(),
    getCurrentSeasonSummary(),
    listSeasonEvents(seasonRecord.id),
    listCourses(),
    getPlayer(),
  ]);

  return { tours, currentSeason, schedule, courses, player };
}

export async function getCurrentEvent() {
  const currentSeason = await getCurrentSeasonSummary();
  return getEventDetail(currentSeason.nextEventId);
}

export async function getEventDetail(eventId: string): Promise<EventDetail> {
  const initialEventRecord = await ensureEventInitialized(eventId);
  const eventRecord = await reconcileEventCompletion(initialEventRecord);
  await ensureEventRoundSetups(eventId);
  await backfillMissingHoleScores(eventRecord);

  // Fire the remaining reads in parallel — course, qualification context, and
  // leaderboard rows are independent. Previously each awaited sequentially
  // and qualification was fetched twice (once explicit, once inside
  // mapEventWithQualification).
  const [courseRecord, qualificationCtx, rows, roundRows] = await Promise.all([
    getCourseRecord(eventRecord.courseId),
    buildQualificationContext(eventRecord.seasonId, [eventRecord.tourId]),
    getLeaderboardRows(eventId),
    listEventRounds(eventId),
  ]);

  const qualification = qualifyWithContext(eventRecord, qualificationCtx);
  const event: Event = {
    ...mapEvent(eventRecord),
    playerQualified: qualification.qualified,
    playerQualificationReason: qualification.reason,
  };
  const course = mapCourse(courseRecord);
  const player = rows.find((row) => row.isHuman && row.competitorId === PLAYER_COMPETITOR_ID);

  const nextRoundNumber = player ? getRoundsCompleted(player) + 1 : 1;
  const currentRound = Math.min(Math.max(nextRoundNumber, 1), 4);

  // Derive tee times for every competitor in the current round via the same
  // deterministic pairing function that persists the player's group. No DB
  // rows for AI tee times — pure function.
  const teeBox = await getDefaultTeeBoxForCourse(eventRecord.courseId);
  const holePars = teeBox ? getTeeBoxHolePars(teeBox) : defaultHolePars(courseRecord.par);
  const currentEventRoundRow = roundRows.find((row) => row.roundNumber === currentRound);
  const fieldEntryRows = await getFieldCompetitorIdsFromEntries(eventId);
  const teeTimeByCompetitorId = deriveTeeTimesForRound({
    eventSimulationSeed: eventRecord.simulationSeed,
    roundNumber: currentRound,
    fieldEntries: fieldEntryRows,
  });

  // Resolve competitor names once for partner hydration.
  const partnerIdSet = new Set<string>();
  for (const record of roundRows) {
    for (const id of record.playingPartnerIds) partnerIdSet.add(id);
  }
  const partnerNameRows =
    partnerIdSet.size > 0
      ? await getDatabase()
          .select({ id: competitors.id, name: competitors.name })
          .from(competitors)
          .where(inArray(competitors.id, Array.from(partnerIdSet)))
      : [];
  const partnerNameById = new Map(
    partnerNameRows.map((row) => [row.id, row.name]),
  );

  const roundSetups = roundRows.map(roundSetupFromRecord);
  const schedule: PlayerRoundScheduleEntry[] = roundRows.map((record) => ({
    roundNumber: record.roundNumber,
    teeTimeSlot: record.teeTimeSlot,
    groupNumber: record.groupNumber,
    playingPartners: record.playingPartnerIds.map((id) => ({
      competitorId: id,
      name: partnerNameById.get(id) ?? id,
    })),
  }));

  return {
    event,
    course,
    currentRound,
    cutlineScoreToPar: getCutlineScore(rows),
    player: {
      competitorId: PLAYER_COMPETITOR_ID,
      competitorName: PLAYER_NAME,
      nextRoundNumber,
      roundsCompleted: player ? getRoundsCompleted(player) : 0,
      totalScoreToPar: player?.totalScoreToPar ?? 0,
      status: player?.status ?? 'not_qualified',
      qualified: qualification.qualified,
      qualificationReason: qualification.reason,
      schedule,
    },
    leaderboard: buildLeaderboard(rows, {
      currentRound,
      holePars,
      teeTimeByCompetitorId,
      currentRoundStartedAt: currentEventRoundRow?.startedAt ?? null,
      wallClock: new Date(),
      playerThru: player ? (player.holeScoresByRound[currentRound - 1]?.length ?? 0) : null,
      playerTeeTimeSlot: teeTimeByCompetitorId.get(PLAYER_COMPETITOR_ID) ?? null,
      playerRoundComplete:
        !!player && (player.holeScoresByRound[currentRound - 1]?.length ?? 0) >= 18,
    }),
    roundSetups,
    currentRoundStartedAt: currentEventRoundRow?.startedAt
      ? currentEventRoundRow.startedAt.toISOString()
      : null,
    currentRoundHolePars: holePars,
  };
}

export async function listCurrentStandings(): Promise<StandingsResponse> {
  const db = getDatabase();
  const [currentSeason, tourRows] = await Promise.all([
    getCurrentSeasonSummary(),
    listTours(),
  ]);
  const activeTour = tourRows.find((tour) => tour.id === currentSeason.activeTourId);

  if (!activeTour) {
    throw new Error('Active tour not found for standings.');
  }

  const [latestSnapshot] = await db
    .select({ updatedAt: standingsSnapshots.updatedAt, eventId: standingsSnapshots.eventId })
    .from(standingsSnapshots)
    .where(and(eq(standingsSnapshots.seasonId, currentSeason.seasonId), eq(standingsSnapshots.tourId, currentSeason.activeTourId)))
    .orderBy(descSql('updated_at'))
    .limit(1);

  if (!latestSnapshot) {
    return {
      seasonId: currentSeason.seasonId,
      tourId: currentSeason.activeTourId,
      tourName: activeTour.name,
      updatedAt: null,
      leaderboard: [],
    };
  }

  const rows = await db
    .select({
      competitorId: standingsSnapshots.competitorId,
      competitorName: competitors.name,
      isHuman: competitors.type,
      position: standingsSnapshots.position,
      eventsPlayed: standingsSnapshots.eventsPlayed,
      cutsMade: standingsSnapshots.cutsMade,
      wins: standingsSnapshots.wins,
      top10s: standingsSnapshots.top10s,
      points: standingsSnapshots.points,
      earnings: standingsSnapshots.earnings,
      updatedAt: standingsSnapshots.updatedAt,
    })
    .from(standingsSnapshots)
    .innerJoin(competitors, eq(competitors.id, standingsSnapshots.competitorId))
    .where(eq(standingsSnapshots.eventId, latestSnapshot.eventId))
    .orderBy(asc(standingsSnapshots.position));

  const leaderboard: StandingsEntry[] = rows.map((row) => ({
    competitorId: row.competitorId,
    competitorName: row.competitorName,
    isHuman: row.isHuman === 'human',
    position: row.position,
    eventsPlayed: row.eventsPlayed,
    cutsMade: row.cutsMade,
    wins: row.wins,
    top10s: row.top10s,
    points: row.points,
    earnings: row.earnings,
  }));

  return {
    seasonId: currentSeason.seasonId,
    tourId: currentSeason.activeTourId,
    tourName: activeTour.name,
    updatedAt: toIsoString(rows[0].updatedAt),
    leaderboard,
  };
}

export async function getPlayerCareerStatus(): Promise<CareerStatus> {
  const db = getDatabase();
  const [currentSeason, allTours, currentStandings] = await Promise.all([
    getCurrentSeasonSummary(),
    listTours(),
    listCurrentStandings(),
  ]);
  const activeTour = allTours.find((tour) => tour.id === currentSeason.activeTourId);

  if (!activeTour) {
    throw new Error('Active tour not found for career status.');
  }

  const target = getTourTargetLine(activeTour.id);
  const playerStanding = currentStandings.leaderboard.find((entry) => entry.competitorId === PLAYER_COMPETITOR_ID) ?? null;

  const [latestOutcomeRow] = await db
    .select({
      seasonId: seasonOutcomes.seasonId,
      tourId: seasonOutcomes.tourId,
      finalPosition: seasonOutcomes.finalPosition,
      totalPoints: seasonOutcomes.totalPoints,
      totalEarnings: seasonOutcomes.totalEarnings,
      outcomeType: seasonOutcomes.outcomeType,
      nextTourId: seasonOutcomes.nextTourId,
      completedAt: seasonOutcomes.completedAt,
      seasonYear: seasons.year,
      tourName: tours.name,
    })
    .from(seasonOutcomes)
    .innerJoin(seasons, eq(seasons.id, seasonOutcomes.seasonId))
    .innerJoin(tours, eq(tours.id, seasonOutcomes.tourId))
    .where(eq(seasonOutcomes.competitorId, PLAYER_COMPETITOR_ID))
    .orderBy(descSql('completed_at'))
    .limit(1);

  const nextTour = latestOutcomeRow ? allTours.find((tour) => tour.id === latestOutcomeRow.nextTourId) : null;

  return {
    competitorId: PLAYER_COMPETITOR_ID,
    competitorName: PLAYER_NAME,
    currentTourId: activeTour.id,
    currentTourName: activeTour.name,
    seasonYear: currentSeason.year,
    currentStandingPosition: playerStanding?.position ?? null,
    targetLine: target.line,
    targetDescription: target.description,
    latestOutcome: latestOutcomeRow && nextTour
      ? {
          seasonId: latestOutcomeRow.seasonId,
          seasonYear: latestOutcomeRow.seasonYear,
          tourId: latestOutcomeRow.tourId,
          tourName: latestOutcomeRow.tourName,
          finalPosition: latestOutcomeRow.finalPosition,
          totalPoints: latestOutcomeRow.totalPoints,
          totalEarnings: latestOutcomeRow.totalEarnings,
          outcomeType: latestOutcomeRow.outcomeType as 'promoted' | 'retained_card' | 'retained_status' | 'relegated',
          nextTourId: latestOutcomeRow.nextTourId,
          nextTourName: nextTour.name,
          completedAt: toIsoString(latestOutcomeRow.completedAt),
        }
      : null,
  };
}

export async function listSeasonEventResults(): Promise<EventResultsResponse> {
  const db = getDatabase();
  const [currentSeason, tourRows] = await Promise.all([getActiveSeason(), listTours()]);

  const completedEvents = await db
    .select({
      eventId: events.id,
      eventName: events.name,
      eventType: events.eventType,
      eventEndsAt: events.endsAt,
      courseName: courses.name,
      tourId: events.tourId,
      playerFinishPosition: eventEntries.finishPosition,
      playerScoreToPar: eventEntries.totalScoreToPar,
      playerEarnings: eventEntries.earnings,
      playerPoints: eventEntries.pointsAwarded,
    })
    .from(eventEntries)
    .innerJoin(events, eq(events.id, eventEntries.eventId))
    .innerJoin(courses, eq(courses.id, events.courseId))
    .where(
      and(
        eq(events.seasonId, currentSeason.id),
        eq(events.status, 'completed'),
        eq(eventEntries.competitorId, PLAYER_COMPETITOR_ID),
      ),
    )
    .orderBy(descSql('events.ends_at'));

  const results = [];

  // Fetch every winner for the completed event set in a single query instead
  // of issuing one round-trip per event (classic N+1).
  const eventIds = completedEvents.map((e) => e.eventId);
  const winnersById = new Map<string, { winnerName: string; winnerScoreToPar: number }>();

  if (eventIds.length > 0) {
    const winnerRows = await db
      .select({
        eventId: eventEntries.eventId,
        winnerName: competitors.name,
        winnerScoreToPar: eventEntries.totalScoreToPar,
      })
      .from(eventEntries)
      .innerJoin(competitors, eq(competitors.id, eventEntries.competitorId))
      .where(and(inArray(eventEntries.eventId, eventIds), eq(eventEntries.finishPosition, 1)));

    for (const row of winnerRows) {
      winnersById.set(row.eventId, {
        winnerName: row.winnerName,
        winnerScoreToPar: row.winnerScoreToPar,
      });
    }
  }

  for (const completedEvent of completedEvents) {
    const winner = winnersById.get(completedEvent.eventId);
    const eventTour = tourRows.find((tour) => tour.id === completedEvent.tourId);

    if (!winner || !eventTour || completedEvent.playerFinishPosition === null) {
      continue;
    }

    results.push({
      eventId: completedEvent.eventId,
      eventName: completedEvent.eventName,
      eventType: completedEvent.eventType,
      completedAt: toIsoString(completedEvent.eventEndsAt),
      courseName: completedEvent.courseName,
      tourId: completedEvent.tourId,
      tourName: eventTour.name,
      playerFinishPosition: completedEvent.playerFinishPosition,
      playerScoreToPar: completedEvent.playerScoreToPar,
      playerEarnings: completedEvent.playerEarnings,
      playerPoints: completedEvent.playerPoints,
      winnerName: winner.winnerName,
      winnerScoreToPar: winner.winnerScoreToPar,
    });
  }

  return {
    seasonId: currentSeason.id,
    seasonYear: currentSeason.year,
    results,
  };
}

export async function listImports(): Promise<ImportListResponse> {
  await seedBaseData();
  const db = getDatabase();
  const rows = await db.select().from(imports).orderBy(descSql('created_at'));

  return {
    imports: rows.map(mapImportRecord),
  };
}

export async function createImportRecord(input: CreateImport) {
  await seedBaseData();
  const db = getDatabase();
  const createdAt = new Date();
  const status = input.source === 'gspro_scorecard_image' ? 'needs_review' : 'uploaded';

  const record = {
    id: `import-${createdAt.getTime()}`,
    source: input.source,
    fileName: input.fileName,
    storedPath: input.storedPath,
    mimeType: input.mimeType ?? null,
    fileSize: input.fileSize ?? null,
    status,
    parsedSummary: null,
    notes: input.notes ?? null,
    createdAt,
    parsedAt: null,
  };

  await db.insert(imports).values(record);

  return mapImportRecord(record);
}

export async function processImportRecord(importId: string) {
  await seedBaseData();
  const db = getDatabase();
  const record = await getImportRecord(importId);

  try {
    const result = record.source === 'gspro_scorecard_image'
      ? parseScorecardImageImport()
      : await parseCsvImport(record);

    const parsedAt = new Date();

    await db
      .update(imports)
      .set({
        status: 'parsed',
        parsedSummary: result.parsedSummary,
        notes: result.notes,
        parsedAt,
      })
      .where(eq(imports.id, importId));
  } catch (error) {
    await db
      .update(imports)
      .set({
        status: 'failed',
        parsedSummary: null,
        notes: error instanceof Error ? error.message : 'Import processing failed.',
        parsedAt: new Date(),
      })
      .where(eq(imports.id, importId));
  }

  return mapImportRecord(await getImportRecord(importId));
}

/**
 * Shared finalization once the player's round row hits 18 holes (or a whole
 * round is submitted directly). Updates scoring stats/history, shadow
 * competitor, simulates field, applies cut, finalizes event.
 */
async function finalizePlayerRound(opts: {
  eventRecord: typeof events.$inferSelect;
  playerEntryId: string;
  playerRecord: PlayerRecord;
  courseRecord: typeof courses.$inferSelect;
  teeBox: ReturnType<typeof mapTeeBox>;
  roundNumber: number;
  totalStrokes: number;
}) {
  const { eventRecord, playerEntryId, playerRecord, courseRecord, teeBox, roundNumber, totalStrokes } = opts;
  const db = getDatabase();

  const expectedGross = Number(playerRecord.scoringAverageMean);
  const newStdev = domainUpdateScoringStdev(
    Number(playerRecord.scoringStdev),
    expectedGross,
    totalStrokes,
  );
  await db
    .update(players)
    .set({ scoringStdev: newStdev.toFixed(2), updatedAt: new Date() })
    .where(eq(players.id, playerRecord.id));

  await recordScoringHistoryEntry({
    playerId: playerRecord.id,
    courseId: courseRecord.id,
    teeBoxId: teeBox.id,
    grossStrokes: totalStrokes,
    eventId: eventRecord.id,
    roundNumber,
  });

  await syncPlayerShadowCompetitor(playerRecord.id);
  await updateEntryTotals(playerEntryId);
  await simulateFieldRoundForEvent(eventRecord, roundNumber);

  if (roundNumber >= 2) {
    await applyCutIfNeeded(eventRecord.id);
  }

  if (roundNumber === 4) {
    await db
      .update(eventEntries)
      .set({ status: 'completed' })
      .where(eq(eventEntries.id, playerEntryId));
  }

  await finalizeEventIfComplete(eventRecord);
}

export async function appendPlayerHoleScore(input: {
  eventId: string;
  roundNumber: number;
  holeIndex: number;
  strokes: number;
}): Promise<EventDetail> {
  const { eventId, roundNumber, holeIndex, strokes } = input;
  const db = getDatabase();

  const playerRecord = await getPlayerRecord();
  if (!playerRecord) throw new PlayerNotFoundError();

  const eventRecord = await ensureEventInitialized(eventId);
  const qualification = await getPlayerQualification(eventRecord);
  if (!qualification.qualified) {
    throw new Error(qualification.reason ?? 'Player is not qualified for this event.');
  }

  const courseRecord = await getCourseRecord(eventRecord.courseId);
  const teeBox = await getDefaultTeeBoxForCourse(eventRecord.courseId);
  if (!teeBox) throw new Error('Event course is missing a tee box.');

  const playerEntry = await getPlayerEntry(eventId);
  if (playerEntry.status === 'cut') {
    throw new Error('Player has missed the cut and cannot post more holes.');
  }
  if (playerEntry.status === 'completed') {
    throw new Error('Event is already complete for the player.');
  }

  // Defensive: ensure the round is started.
  await startEventRound(eventId, roundNumber);
  await db.update(events).set({ status: 'in_progress' }).where(eq(events.id, eventId));

  const [existing] = await db
    .select()
    .from(rounds)
    .where(
      and(
        eq(rounds.eventEntryId, playerEntry.id),
        eq(rounds.roundNumber, roundNumber),
      ),
    )
    .limit(1);

  const priorScores = Array.isArray(existing?.holeScores)
    ? ((existing!.holeScores as unknown as number[]) ?? [])
    : [];

  const expectedHole = priorScores.length + 1;
  if (holeIndex !== expectedHole) {
    throw new Error(
      `Out-of-order hole submission: expected hole ${expectedHole}, received ${holeIndex}.`,
    );
  }

  const nextScores = [...priorScores, strokes];
  const totalStrokes = nextScores.reduce((a, b) => a + b, 0);
  const scoreToPar = totalStrokes - teeBox.par;

  if (!existing) {
    await db.insert(rounds).values({
      eventId,
      eventEntryId: playerEntry.id,
      roundNumber,
      strokes: totalStrokes,
      scoreToPar,
      holeScores: nextScores,
      sourceType: 'manual',
      sourceReference: null,
      source: 'posted',
      completedAt: new Date(),
    });
  } else {
    await db
      .update(rounds)
      .set({
        strokes: totalStrokes,
        scoreToPar,
        holeScores: nextScores,
      })
      .where(
        and(
          eq(rounds.eventEntryId, playerEntry.id),
          eq(rounds.roundNumber, roundNumber),
        ),
      );
  }

  await updateEntryTotals(playerEntry.id);

  if (nextScores.length === 18) {
    await finalizePlayerRound({
      eventRecord,
      playerEntryId: playerEntry.id,
      playerRecord,
      courseRecord,
      teeBox,
      roundNumber,
      totalStrokes,
    });
  }

  const [updatedEvent] = await db.select().from(events).where(eq(events.id, eventId)).limit(1);
  if (updatedEvent?.status === 'completed') {
    const currentSeason = await getCurrentSeasonSummary();
    if (currentSeason.nextEventId !== eventId) {
      return getCurrentEvent();
    }
  }

  return getEventDetail(eventId);
}

async function getPlayerRecord(): Promise<PlayerRecord | null> {
  const db = getDatabase();
  const [row] = await db.select().from(players).limit(1);
  return row ?? null;
}

export async function submitPlayerRound(eventId: string, submission: RoundSubmission): Promise<EventDetail> {
  const db = getDatabase();

  const player = await getPlayer();
  if (!player) {
    throw new PlayerNotFoundError();
  }

  const eventRecord = await ensureEventInitialized(eventId);
  const qualification = await getPlayerQualification(eventRecord);

  if (!qualification.qualified) {
    throw new Error(qualification.reason ?? 'Player is not qualified for this event.');
  }

  const courseRecord = await getCourseRecord(eventRecord.courseId);
  const teeBox = await getDefaultTeeBoxForCourse(eventRecord.courseId);

  if (!teeBox) {
    throw new Error('Event course is missing a tee box; cannot accept round.');
  }

  const playerEntry = await getPlayerEntry(eventId);
  const playerRounds = await db
    .select({ roundNumber: rounds.roundNumber, holeScores: rounds.holeScores })
    .from(rounds)
    .where(eq(rounds.eventEntryId, playerEntry.id))
    .orderBy(asc(rounds.roundNumber));

  const completedRounds = playerRounds.filter((r) => {
    const hs = Array.isArray(r.holeScores) ? (r.holeScores as unknown as number[]) : null;
    return !hs || hs.length === 0 || hs.length >= 18;
  });
  const roundNumber = completedRounds.length + 1;

  if (playerEntry.status === 'cut') {
    throw new Error('Player has missed the cut and cannot submit another round.');
  }

  if (playerEntry.status === 'completed' || roundNumber > 4) {
    throw new Error('Event is already complete for the player.');
  }

  await db.update(events).set({ status: 'in_progress' }).where(eq(events.id, eventId));

  // Ensure the round is marked started, stamped 4.5h ago so it reads complete.
  await ensureEventRoundSetups(eventId);
  const [eventRoundRow] = await db
    .select()
    .from(eventRounds)
    .where(
      and(eq(eventRounds.eventId, eventId), eq(eventRounds.roundNumber, roundNumber)),
    )
    .limit(1);
  if (eventRoundRow && !eventRoundRow.startedAt) {
    await db
      .update(eventRounds)
      .set({
        startedAt: new Date(Date.now() - 4.5 * 60 * 60 * 1000),
        updatedAt: new Date(),
      })
      .where(eq(eventRounds.id, eventRoundRow.id));
  }

  const holePars = getTeeBoxHolePars(teeBox);
  const playerHoleScores = distributeRoundToHoles({
    totalStrokes: submission.strokes,
    holePars,
    seed: `${eventRecord.simulationSeed}:${roundNumber}:player:${player.id}`,
    skillRating: Math.round(Number(player.handicapIndex)),
  });

  await db
    .insert(rounds)
    .values({
      eventId,
      eventEntryId: playerEntry.id,
      roundNumber,
      strokes: submission.strokes,
      scoreToPar: submission.strokes - courseRecord.par,
      holeScores: playerHoleScores,
      sourceType: 'manual',
      sourceReference: null,
      source: 'posted',
      completedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [rounds.eventEntryId, rounds.roundNumber],
      set: {
        strokes: submission.strokes,
        scoreToPar: submission.strokes - courseRecord.par,
        holeScores: playerHoleScores,
        sourceType: 'manual',
        source: 'posted',
        completedAt: new Date(),
      },
    });

  const playerDbRecord = await getPlayerRecord();
  if (!playerDbRecord) throw new PlayerNotFoundError();

  await finalizePlayerRound({
    eventRecord,
    playerEntryId: playerEntry.id,
    playerRecord: playerDbRecord,
    courseRecord,
    teeBox,
    roundNumber,
    totalStrokes: submission.strokes,
  });

  const [updatedEvent] = await db.select().from(events).where(eq(events.id, eventId)).limit(1);

  if (updatedEvent?.status === 'completed') {
    const currentSeason = await getCurrentSeasonSummary();

    if (currentSeason.nextEventId !== eventId) {
      return getCurrentEvent();
    }
  }

  return getEventDetail(eventId);
}

// ──────────────────────────────────────────────────────────────────────────
// Player, tee boxes, scoring history
// ──────────────────────────────────────────────────────────────────────────

function mapTeeBox(record: CourseTeeBoxRecord) {
  const holePars = Array.isArray(record.holePars)
    ? (record.holePars as unknown as number[])
    : [];
  return {
    id: record.id,
    courseId: record.courseId,
    name: record.name,
    yardage: record.yardage,
    rating: Number(record.rating),
    slope: record.slope,
    par: record.par,
    holePars,
    createdAt: toIsoString(record.createdAt),
  };
}

function mapPlayer(record: PlayerRecord): Player {
  return {
    id: record.id,
    name: record.name,
    nationality: record.nationality,
    handicapIndex: Number(record.handicapIndex),
    scoringAverageMean: Number(record.scoringAverageMean),
    scoringStdev: Number(record.scoringStdev),
    preferredTeeBox: record.preferredTeeBox as Player['preferredTeeBox'],
    difficultyPreference: record.difficultyPreference as Player['difficultyPreference'],
    homeCoursePar: record.homeCoursePar,
    onboardedAt: toIsoString(record.onboardedAt),
    createdAt: toIsoString(record.createdAt),
    updatedAt: toIsoString(record.updatedAt),
  };
}

function mapScoringHistoryEntry(record: PlayerScoringHistoryRecord): ScoringHistoryEntry {
  return {
    id: record.id,
    playerId: record.playerId,
    eventId: record.eventId,
    roundNumber: record.roundNumber,
    courseId: record.courseId,
    teeBoxId: record.teeBoxId,
    grossStrokes: record.grossStrokes,
    scoreDifferential: Number(record.scoreDifferential),
    postedAt: toIsoString(record.postedAt),
  };
}

export async function getPlayer(): Promise<Player | null> {
  await seedBaseData();
  const db = getDatabase();
  const [row] = await db.select().from(players).limit(1);

  return row ? mapPlayer(row) : null;
}

export async function getCourseTeeBoxes(courseId: string) {
  await seedBaseData();
  const db = getDatabase();
  const rows = await db
    .select()
    .from(courseTeeBoxes)
    .where(eq(courseTeeBoxes.courseId, courseId))
    .orderBy(asc(courseTeeBoxes.name));

  return rows.map(mapTeeBox);
}

export async function getDefaultTeeBoxForCourse(courseId: string) {
  const db = getDatabase();
  const [row] = await db
    .select()
    .from(courseTeeBoxes)
    .where(and(eq(courseTeeBoxes.courseId, courseId), eq(courseTeeBoxes.name, 'Championship')))
    .limit(1);

  if (row) {
    return mapTeeBox(row);
  }

  // Fallback: first tee box available for this course.
  const [fallback] = await db
    .select()
    .from(courseTeeBoxes)
    .where(eq(courseTeeBoxes.courseId, courseId))
    .limit(1);

  return fallback ? mapTeeBox(fallback) : null;
}

async function getReferenceCourse() {
  const db = getDatabase();
  const [row] = await db.select().from(courses).orderBy(asc(courses.name)).limit(1);

  if (!row) {
    throw new Error('No courses available to derive initial scoring baseline.');
  }

  return row;
}

export async function createPlayer(input: CreatePlayerInput): Promise<Player> {
  await seedBaseData();
  const db = getDatabase();

  const [existing] = await db.select({ id: players.id }).from(players).limit(1);

  if (existing) {
    throw new PlayerAlreadyExistsError();
  }

  const referenceCourse = await getReferenceCourse();
  const referenceTeeBox = await getDefaultTeeBoxForCourse(referenceCourse.id);

  if (!referenceTeeBox) {
    throw new Error('Reference course is missing a tee box; cannot derive scoring baseline.');
  }

  const mean = deriveInitialScoringMean(
    input.handicapIndex,
    referenceTeeBox.rating,
    referenceTeeBox.slope,
  );
  const stdev = deriveInitialScoringStdev(input.handicapIndex);

  const [inserted] = await db
    .insert(players)
    .values({
      name: input.name,
      nationality: input.nationality ?? null,
      handicapIndex: input.handicapIndex.toFixed(1),
      scoringAverageMean: mean.toFixed(2),
      scoringStdev: stdev.toFixed(2),
      preferredTeeBox: input.preferredTeeBox,
      difficultyPreference: input.difficultyPreference,
      homeCoursePar: input.homeCoursePar ?? null,
    })
    .returning();

  await syncPlayerShadowCompetitor(inserted.id);

  return mapPlayer(inserted);
}

export async function updatePlayer(id: string, patch: UpdatePlayerInput): Promise<Player> {
  const db = getDatabase();
  const updates: Record<string, unknown> = { updatedAt: new Date() };

  if (patch.name !== undefined) updates.name = patch.name;
  if (patch.nationality !== undefined) updates.nationality = patch.nationality;
  if (patch.handicapIndex !== undefined) {
    updates.handicapIndex = patch.handicapIndex.toFixed(1);
  }
  if (patch.preferredTeeBox !== undefined) updates.preferredTeeBox = patch.preferredTeeBox;
  if (patch.difficultyPreference !== undefined) {
    updates.difficultyPreference = patch.difficultyPreference;
  }
  if (patch.homeCoursePar !== undefined) updates.homeCoursePar = patch.homeCoursePar;

  const [updated] = await db
    .update(players)
    .set(updates)
    .where(eq(players.id, id))
    .returning();

  if (!updated) {
    throw new PlayerNotFoundError();
  }

  await syncPlayerShadowCompetitor(updated.id);

  return mapPlayer(updated);
}

type RecordScoringHistoryInput = {
  playerId: string;
  courseId: string;
  teeBoxId: string;
  grossStrokes: number;
  eventId?: string | null;
  roundNumber?: number | null;
};

export async function recordScoringHistoryEntry(
  input: RecordScoringHistoryInput,
): Promise<ScoringHistoryEntry> {
  const db = getDatabase();
  const [teeBox] = await db
    .select()
    .from(courseTeeBoxes)
    .where(eq(courseTeeBoxes.id, input.teeBoxId))
    .limit(1);

  if (!teeBox) {
    throw new Error(`Tee box not found for id ${input.teeBoxId}`);
  }

  const differential = computeScoreDifferential(
    input.grossStrokes,
    Number(teeBox.rating),
    teeBox.slope,
  );

  const [inserted] = await db
    .insert(playerScoringHistory)
    .values({
      playerId: input.playerId,
      eventId: input.eventId ?? null,
      roundNumber: input.roundNumber ?? null,
      courseId: input.courseId,
      teeBoxId: input.teeBoxId,
      grossStrokes: input.grossStrokes,
      scoreDifferential: differential.toFixed(1),
    })
    .returning();

  return mapScoringHistoryEntry(inserted);
}

export async function getRecentScoringHistory(
  playerId: string,
  limit = 20,
): Promise<ScoringHistoryEntry[]> {
  const db = getDatabase();
  const rows = await db
    .select()
    .from(playerScoringHistory)
    .where(eq(playerScoringHistory.playerId, playerId))
    .orderBy(descSql('posted_at'))
    .limit(limit);

  return rows.map(mapScoringHistoryEntry);
}

// ──────────────────────────────────────────────────────────────────────────
// Field-simulation helpers (bulk / shadow sync)
// ──────────────────────────────────────────────────────────────────────────

export async function listCompetitorsForEvent(eventId: string) {
  const db = getDatabase();
  const rows = await db
    .select({
      id: competitors.id,
      name: competitors.name,
      type: competitors.type,
      tourLevel: competitors.tourLevel,
      skillRating: competitors.skillRating,
      variance: competitors.variance,
      form: competitors.form,
      isActive: competitors.isActive,
    })
    .from(eventEntries)
    .innerJoin(competitors, eq(competitors.id, eventEntries.competitorId))
    .where(eq(eventEntries.eventId, eventId));

  return rows.map((row) => ({
    ...row,
    skillRating: Number(row.skillRating),
    variance: Number(row.variance),
    form: Number(row.form),
  }));
}

export async function listRoundsForEvent(eventId: string) {
  const db = getDatabase();
  return db.select().from(rounds).where(eq(rounds.eventId, eventId));
}

export async function insertRounds(newRounds: (typeof rounds.$inferInsert)[]) {
  if (newRounds.length === 0) return;
  const db = getDatabase();
  await db.insert(rounds).values(newRounds).onConflictDoNothing();
}

// ──────────────────────────────────────────────────────────────────────────
// Event round setups + pairings
// ──────────────────────────────────────────────────────────────────────────

function mapEventRound(record: EventRoundRecord): EventRoundRecord & {
  playingPartnerIds: string[];
} {
  const partners = Array.isArray(record.playingPartnerIds)
    ? (record.playingPartnerIds as unknown as string[])
    : [];
  return { ...record, playingPartnerIds: partners };
}

function roundSetupFromRecord(record: EventRoundRecord): RoundSetup {
  return {
    roundNumber: record.roundNumber,
    pinPositionLabel: record.pinPositionLabel,
    pinPositionCode: record.pinPositionCode as RoundSetup['pinPositionCode'],
    windSpeedMin: record.windSpeedMin,
    windSpeedMax: record.windSpeedMax,
    windDirection: record.windDirection as RoundSetup['windDirection'],
    greenSpeed: record.greenSpeed as RoundSetup['greenSpeed'],
    greenSpeedStimp: record.greenSpeedStimp,
    firmness: record.firmness as RoundSetup['firmness'],
  };
}

export async function listEventRounds(eventId: string) {
  const db = getDatabase();
  const rows = await db
    .select()
    .from(eventRounds)
    .where(eq(eventRounds.eventId, eventId))
    .orderBy(asc(eventRounds.roundNumber));

  return rows.map(mapEventRound);
}

async function getFieldCompetitorIdsFromEntries(eventId: string) {
  const db = getDatabase();
  const rows = await db
    .select({
      competitorId: eventEntries.competitorId,
      status: eventEntries.status,
      totalScoreToPar: eventEntries.totalScoreToPar,
    })
    .from(eventEntries)
    .where(eq(eventEntries.eventId, eventId));
  return rows;
}

async function buildLeaderboardOrderForPairings(
  eventId: string,
  onlyMadeCut: boolean,
): Promise<string[]> {
  const db = getDatabase();
  const rows = await db
    .select({
      competitorId: eventEntries.competitorId,
      status: eventEntries.status,
      totalScoreToPar: eventEntries.totalScoreToPar,
    })
    .from(eventEntries)
    .where(eq(eventEntries.eventId, eventId))
    .orderBy(asc(eventEntries.totalScoreToPar), asc(eventEntries.competitorId));

  const filtered = onlyMadeCut
    ? rows.filter((row) => row.status !== 'cut')
    : rows;

  // `ordered ASC` = best first → lowest score first → leaders first.
  return filtered.map((row) => row.competitorId);
}

async function insertEventRoundRow(
  eventId: string,
  roundNumber: number,
  setup: RoundSetup,
  group: { teeTimeSlot: string; groupNumber: number; competitorIds: string[] },
  playerCompetitorId: string,
) {
  const db = getDatabase();
  const playingPartnerIds = group.competitorIds.filter(
    (id) => id !== playerCompetitorId,
  );

  await db
    .insert(eventRounds)
    .values({
      eventId,
      roundNumber,
      pinPositionLabel: setup.pinPositionLabel,
      pinPositionCode: setup.pinPositionCode,
      windSpeedMin: setup.windSpeedMin,
      windSpeedMax: setup.windSpeedMax,
      windDirection: setup.windDirection,
      greenSpeed: setup.greenSpeed,
      greenSpeedStimp: setup.greenSpeedStimp,
      firmness: setup.firmness,
      teeTimeSlot: group.teeTimeSlot,
      groupNumber: group.groupNumber,
      playingPartnerIds,
    })
    .onConflictDoNothing();
}

async function upsertEventRoundRow(
  eventId: string,
  roundNumber: number,
  setup: RoundSetup,
  group: { teeTimeSlot: string; groupNumber: number; competitorIds: string[] },
  playerCompetitorId: string,
) {
  const db = getDatabase();
  const playingPartnerIds = group.competitorIds.filter(
    (id) => id !== playerCompetitorId,
  );

  const values = {
    eventId,
    roundNumber,
    pinPositionLabel: setup.pinPositionLabel,
    pinPositionCode: setup.pinPositionCode,
    windSpeedMin: setup.windSpeedMin,
    windSpeedMax: setup.windSpeedMax,
    windDirection: setup.windDirection,
    greenSpeed: setup.greenSpeed,
    greenSpeedStimp: setup.greenSpeedStimp,
    firmness: setup.firmness,
    teeTimeSlot: group.teeTimeSlot,
    groupNumber: group.groupNumber,
    playingPartnerIds,
    updatedAt: new Date(),
  };

  await db
    .insert(eventRounds)
    .values(values)
    .onConflictDoUpdate({
      target: [eventRounds.eventId, eventRounds.roundNumber],
      set: {
        pinPositionLabel: values.pinPositionLabel,
        pinPositionCode: values.pinPositionCode,
        windSpeedMin: values.windSpeedMin,
        windSpeedMax: values.windSpeedMax,
        windDirection: values.windDirection,
        greenSpeed: values.greenSpeed,
        greenSpeedStimp: values.greenSpeedStimp,
        firmness: values.firmness,
        teeTimeSlot: values.teeTimeSlot,
        groupNumber: values.groupNumber,
        playingPartnerIds: values.playingPartnerIds,
        updatedAt: values.updatedAt,
      },
    });
}

/**
 * Idempotent: if all 4 rounds already exist, return them.
 * Otherwise generate setups + pairings for any missing rounds.
 * For R3/R4 when generating fresh before the cut exists, we fall back to
 * the current leaderboard order (which will just be by totalScoreToPar
 * with ties broken by id).
 */
export async function ensureEventRoundSetups(eventId: string) {
  const existing = await listEventRounds(eventId);
  if (existing.length >= 4) return existing;

  const eventRecord = await getEventRecord(eventId);
  const withSeed = await ensureEventSimulationSeed(eventRecord);
  const fieldRows = await getFieldCompetitorIdsFromEntries(eventId);
  const fieldIds = fieldRows.map((row) => row.competitorId);

  if (fieldIds.length === 0 || !fieldIds.includes(PLAYER_COMPETITOR_ID)) {
    // Field not yet initialized (or player not qualified); defer.
    return existing;
  }

  const existingByRound = new Map(
    existing.map((record) => [record.roundNumber, record]),
  );

  for (let roundNumber = 1; roundNumber <= 4; roundNumber += 1) {
    if (existingByRound.has(roundNumber)) continue;

    const setup = generateRoundSetup(withSeed.simulationSeed, roundNumber);

    let leaderboardOrder: string[] | undefined;
    if (roundNumber >= 3) {
      leaderboardOrder = await buildLeaderboardOrderForPairings(eventId, false);
    }

    const pairing = pairField({
      seed: withSeed.simulationSeed,
      roundNumber,
      playerCompetitorId: PLAYER_COMPETITOR_ID,
      fieldCompetitorIds: fieldIds,
      leaderboardOrder,
    });

    await insertEventRoundRow(
      eventId,
      roundNumber,
      setup,
      {
        teeTimeSlot: pairing.teeTimeSlot,
        groupNumber: pairing.groupNumber,
        competitorIds: [PLAYER_COMPETITOR_ID, ...pairing.playingPartnerIds],
      },
      PLAYER_COMPETITOR_ID,
    );
  }

  return listEventRounds(eventId);
}

/**
 * Regenerate pairings for R3 and R4 after the cut, using the current
 * post-cut leaderboard order. Leaves R1/R2 rows untouched.
 */
export async function regenerateWeekendPairings(eventId: string) {
  const eventRecord = await getEventRecord(eventId);
  const withSeed = await ensureEventSimulationSeed(eventRecord);
  const fieldRows = await getFieldCompetitorIdsFromEntries(eventId);
  if (fieldRows.length === 0) return;

  // Post-cut eligible field only.
  const madeCutField = fieldRows
    .filter((row) => row.status !== 'cut')
    .map((row) => row.competitorId);

  if (!madeCutField.includes(PLAYER_COMPETITOR_ID)) {
    // Player missed cut — nothing useful to pair the player with.
    return;
  }

  const leaderboardOrder = await buildLeaderboardOrderForPairings(
    eventId,
    true,
  );

  for (const roundNumber of [3, 4] as const) {
    const setup = generateRoundSetup(withSeed.simulationSeed, roundNumber);
    const pairing = pairField({
      seed: withSeed.simulationSeed,
      roundNumber,
      playerCompetitorId: PLAYER_COMPETITOR_ID,
      fieldCompetitorIds: madeCutField,
      leaderboardOrder,
    });

    await upsertEventRoundRow(
      eventId,
      roundNumber,
      setup,
      {
        teeTimeSlot: pairing.teeTimeSlot,
        groupNumber: pairing.groupNumber,
        competitorIds: [PLAYER_COMPETITOR_ID, ...pairing.playingPartnerIds],
      },
      PLAYER_COMPETITOR_ID,
    );
  }
}

async function resolvePlayingPartners(
  competitorIds: string[],
): Promise<PlayingPartner[]> {
  if (competitorIds.length === 0) return [];
  const db = getDatabase();
  const rows = await db
    .select({ id: competitors.id, name: competitors.name })
    .from(competitors)
    .where(inArray(competitors.id, competitorIds));
  const byId = new Map(rows.map((row) => [row.id, row.name]));
  return competitorIds.map((id) => ({
    competitorId: id,
    name: byId.get(id) ?? id,
  }));
}

export async function getEventBriefing(
  eventId: string,
): Promise<BriefingResponse> {
  const eventRecord = await ensureEventInitialized(eventId);
  await ensureEventRoundSetups(eventId);

  const [courseRecord, teeBox, rounds] = await Promise.all([
    getCourseRecord(eventRecord.courseId),
    getDefaultTeeBoxForCourse(eventRecord.courseId),
    listEventRounds(eventId),
  ]);

  if (!teeBox) throw new Error('Course is missing a tee box.');

  const leaderboardRows = await getLeaderboardRows(eventId);
  const player = leaderboardRows.find(
    (row) => row.isHuman && row.competitorId === PLAYER_COMPETITOR_ID,
  );
  const nextRoundNumber = player ? getRoundsCompleted(player) + 1 : 1;
  const currentRoundNumber = Math.min(Math.max(nextRoundNumber, 1), 4);

  const roundRecord =
    rounds.find((r) => r.roundNumber === currentRoundNumber) ?? rounds[0];

  if (!roundRecord) {
    throw new Error('No round setup available for event.');
  }

  const setup = roundSetupFromRecord(roundRecord);
  const partners = await resolvePlayingPartners(roundRecord.playingPartnerIds);
  const gsproSetupText = formatGsproSetupText({
    courseName: courseRecord.name,
    teeBox: {
      name: teeBox.name,
      yardage: teeBox.yardage,
      rating: teeBox.rating,
      slope: teeBox.slope,
    },
    setup,
  });

  return {
    eventId,
    currentRoundNumber,
    course: {
      name: courseRecord.name,
      par: courseRecord.par,
      yardage: courseRecord.yardage,
    },
    teeBox: {
      name: teeBox.name,
      yardage: teeBox.yardage,
      rating: teeBox.rating,
      slope: teeBox.slope,
    },
    setup,
    playerTeeTime: {
      teeTimeSlot: roundRecord.teeTimeSlot,
      groupNumber: roundRecord.groupNumber,
    },
    playingPartners: partners,
    conditionsLabel: eventRecord.conditionsLabel,
    conditionsModifier: Number(eventRecord.conditionsModifier),
    gsproSetupText,
  };
}

export async function markCutCompetitors(eventId: string, competitorIds: string[]) {
  if (competitorIds.length === 0) return;
  const db = getDatabase();
  await db
    .update(eventEntries)
    .set({ status: 'cut' })
    .where(and(eq(eventEntries.eventId, eventId), inArray(eventEntries.competitorId, competitorIds)));
}

function deriveTeeTimesForRound(input: {
  eventSimulationSeed: string;
  roundNumber: number;
  fieldEntries: Array<{ competitorId: string; status: string; totalScoreToPar: number }>;
}): Map<string, string> {
  const { eventSimulationSeed, roundNumber, fieldEntries } = input;
  const map = new Map<string, string>();

  const eligible =
    roundNumber >= 3
      ? fieldEntries.filter((row) => row.status !== 'cut')
      : fieldEntries;
  const fieldIds = eligible.map((row) => row.competitorId);

  if (fieldIds.length === 0 || !fieldIds.includes(PLAYER_COMPETITOR_ID)) {
    return map;
  }

  let leaderboardOrder: string[] | undefined;
  if (roundNumber >= 3) {
    leaderboardOrder = [...eligible]
      .sort(
        (a, b) =>
          a.totalScoreToPar - b.totalScoreToPar ||
          (a.competitorId < b.competitorId ? -1 : 1),
      )
      .map((row) => row.competitorId);
  }

  try {
    const pairing = pairField({
      seed: eventSimulationSeed,
      roundNumber,
      playerCompetitorId: PLAYER_COMPETITOR_ID,
      fieldCompetitorIds: fieldIds,
      leaderboardOrder,
    });
    for (const group of pairing.allGroups) {
      for (const id of group.competitorIds) {
        map.set(id, group.teeTimeSlot);
      }
    }
  } catch {
    // Swallow — return empty map if pairing invariants aren't met yet.
  }

  return map;
}

function getTeeBoxHolePars(teeBox: { holePars?: number[]; par: number }): number[] {
  if (Array.isArray(teeBox.holePars) && teeBox.holePars.length === 18) {
    return teeBox.holePars;
  }
  return defaultHolePars(teeBox.par);
}

export async function getHolePars(teeBoxId: string): Promise<number[]> {
  const db = getDatabase();
  const [row] = await db
    .select({ holePars: courseTeeBoxes.holePars, par: courseTeeBoxes.par })
    .from(courseTeeBoxes)
    .where(eq(courseTeeBoxes.id, teeBoxId))
    .limit(1);
  if (!row) throw new Error(`Tee box not found: ${teeBoxId}`);
  return getTeeBoxHolePars({
    holePars: Array.isArray(row.holePars) ? (row.holePars as unknown as number[]) : [],
    par: row.par,
  });
}

export async function updateRoundHoleScores(
  eventEntryId: string,
  roundNumber: number,
  holeScores: number[],
  totalStrokes: number,
  teeBoxPar: number,
) {
  const db = getDatabase();
  await db
    .update(rounds)
    .set({
      holeScores,
      strokes: totalStrokes,
      scoreToPar: totalStrokes - teeBoxPar,
    })
    .where(
      and(
        eq(rounds.eventEntryId, eventEntryId),
        eq(rounds.roundNumber, roundNumber),
      ),
    );
}

/**
 * Idempotent. Stamps event_rounds.started_at if null. Returns the row.
 */
export async function startEventRound(
  eventId: string,
  roundNumber: number,
): Promise<EventRoundRecord & { playingPartnerIds: string[] }> {
  await ensureEventRoundSetups(eventId);
  const db = getDatabase();
  const [existing] = await db
    .select()
    .from(eventRounds)
    .where(
      and(
        eq(eventRounds.eventId, eventId),
        eq(eventRounds.roundNumber, roundNumber),
      ),
    )
    .limit(1);

  if (!existing) {
    throw new Error(`Event round not found for ${eventId} round ${roundNumber}`);
  }

  if (existing.startedAt) {
    return mapEventRound(existing);
  }

  const [updated] = await db
    .update(eventRounds)
    .set({ startedAt: new Date(), updatedAt: new Date() })
    .where(eq(eventRounds.id, existing.id))
    .returning();

  // Pre-simulate AI hole scores so the leaderboard can progressively reveal
  // them as wall-clock advances. Deterministic, idempotent.
  const eventRecord = await getEventRecord(eventId);
  await simulateFieldRoundForEvent(eventRecord, roundNumber);

  return mapEventRound(updated);
}

export class RoundAlreadyInProgressError extends Error {
  constructor() {
    super('Cannot advance clock — player has already posted holes this round.');
    this.name = 'RoundAlreadyInProgressError';
  }
}

/**
 * Advance the event_rounds.startedAt so the virtual wall clock matches the
 * caller-supplied target (or the player's own tee time, by default).
 *
 * Idempotent: same inputs at the same real moment → same computed startedAt.
 * Rejects if the human has already posted any hole in this round.
 */
export async function advanceRoundClock(
  eventId: string,
  roundNumber: number,
  toWallClockIso?: string,
): Promise<EventDetail> {
  await ensureEventRoundSetups(eventId);
  const db = getDatabase();

  const [existing] = await db
    .select()
    .from(eventRounds)
    .where(
      and(
        eq(eventRounds.eventId, eventId),
        eq(eventRounds.roundNumber, roundNumber),
      ),
    )
    .limit(1);
  if (!existing) {
    throw new Error(`Event round not found for ${eventId} round ${roundNumber}`);
  }

  // Block if the player has already posted any hole this round.
  const [playerRound] = await db
    .select({ holeScores: rounds.holeScores })
    .from(rounds)
    .innerJoin(eventEntries, eq(eventEntries.id, rounds.eventEntryId))
    .where(
      and(
        eq(rounds.eventId, eventId),
        eq(rounds.roundNumber, roundNumber),
        eq(eventEntries.competitorId, PLAYER_COMPETITOR_ID),
      ),
    )
    .limit(1);

  const playerHoles = Array.isArray(playerRound?.holeScores)
    ? (playerRound!.holeScores as unknown as number[])
    : [];
  if (playerHoles.length > 0) {
    throw new RoundAlreadyInProgressError();
  }

  // Resolve the player's tee time for this round so we can default the target.
  const playerSchedule = existing;
  const targetWall = toWallClockIso
    ? new Date(toWallClockIso)
    : (() => {
        const slot = playerSchedule.teeTimeSlot; // "HH:MM"
        const now = new Date();
        const midnight = new Date(now);
        midnight.setHours(0, 0, 0, 0);
        const [hh, mm] = slot.split(':').map(Number);
        return new Date(midnight.getTime() + (hh * 60 + mm) * 60_000);
      })();

  const nowRef = new Date();
  const newStartedAt = computeStartedAtForTargetWallClock(
    playerSchedule.teeTimeSlot,
    nowRef,
    targetWall,
  );

  await db
    .update(eventRounds)
    .set({ startedAt: newStartedAt, updatedAt: new Date() })
    .where(eq(eventRounds.id, existing.id));

  // Ensure AI scores are pre-simulated so the UI has data to reveal.
  const eventRecord = await getEventRecord(eventId);
  await simulateFieldRoundForEvent(eventRecord, roundNumber);

  return getEventDetail(eventId);
}

export async function listFieldRoundsForEvent(eventId: string) {
  const db = getDatabase();
  return db.select().from(rounds).where(eq(rounds.eventId, eventId));
}

export async function getCurrentTeeBox(eventId: string) {
  const db = getDatabase();
  const [eventRecord] = await db.select().from(events).where(eq(events.id, eventId)).limit(1);

  if (!eventRecord) {
    throw new Error(`Event not found for id ${eventId}`);
  }

  return getDefaultTeeBoxForCourse(eventRecord.courseId);
}

/**
 * Ensure the human's competitor shadow row reflects their current
 * handicap-derived skill rating. Lower skill rating = better player.
 * Maps WHS index to skillRating roughly 1:1 then clamps into the
 * tour-playable band.
 */
export async function syncPlayerShadowCompetitor(playerId: string) {
  const db = getDatabase();
  const [player] = await db.select().from(players).where(eq(players.id, playerId)).limit(1);

  if (!player) return;

  const handicapIndex = Number(player.handicapIndex);
  const skillRating = Math.round(handicapIndex);
  // Legacy `baseSkill` keeps "higher is better" semantics used elsewhere.
  const baseSkill = -skillRating;

  await db
    .update(competitors)
    .set({
      skillRating: skillRating.toFixed(1),
      baseSkill,
    })
    .where(eq(competitors.id, PLAYER_COMPETITOR_ID));
}

export class PlayerAlreadyExistsError extends Error {
  constructor() {
    super('Player already exists.');
    this.name = 'PlayerAlreadyExistsError';
  }
}

export class PlayerNotFoundError extends Error {
  constructor() {
    super('Player not found.');
    this.name = 'PlayerNotFoundError';
  }
}
