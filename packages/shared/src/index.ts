import { z } from 'zod';

export const appName = 'Golf Sim Tour Career';

export const tourSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  level: z.number().int().positive(),
  defaultFieldSize: z.number().int().positive(),
  defaultCutRule: z.string(),
});

export type Tour = z.infer<typeof tourSchema>;

export const seasonSchema = z.object({
  id: z.string(),
  year: z.number().int(),
  status: z.enum(['upcoming', 'active', 'completed']),
  startsAt: z.string(),
  endsAt: z.string(),
});

export type Season = z.infer<typeof seasonSchema>;

export const courseSchema = z.object({
  id: z.string(),
  name: z.string(),
  source: z.string(),
  sourceUrl: z.string().url(),
  gsproCourseName: z.string().nullable(),
  par: z.number().int(),
  yardage: z.number().int().nullable(),
  difficultyRating: z.number(),
});

export type Course = z.infer<typeof courseSchema>;

export const eventSchema = z.object({
  id: z.string(),
  seasonId: z.string(),
  tourId: z.string(),
  courseId: z.string(),
  name: z.string(),
  slug: z.string(),
  eventType: z.string(),
  status: z.enum(['scheduled', 'in_progress', 'completed']),
  fieldSize: z.number().int().positive(),
  purse: z.number().int().nonnegative(),
  startsAt: z.string(),
  endsAt: z.string(),
  isMajor: z.boolean(),
  isElevated: z.boolean(),
  playerQualified: z.boolean(),
  playerQualificationReason: z.string().nullable(),
  conditionsLabel: z.string().default('Calm'),
  conditionsModifier: z.number().default(0),
});

export type Event = z.infer<typeof eventSchema>;

export const currentSeasonSummarySchema = z.object({
  seasonId: z.string(),
  year: z.number().int(),
  activeTourId: z.string(),
  activeTourName: z.string(),
  nextEventId: z.string(),
  nextEventName: z.string(),
  nextEventStartsAt: z.string(),
});

export type CurrentSeasonSummary = z.infer<typeof currentSeasonSummarySchema>;

export const teeBoxPreferenceSchema = z.enum([
  'tips',
  'championship',
  'member',
  'forward',
]);

export type TeeBoxPreference = z.infer<typeof teeBoxPreferenceSchema>;

export const difficultyPreferenceSchema = z.enum([
  'grinder',
  'contender',
  'legend',
]);

export type DifficultyPreference = z.infer<typeof difficultyPreferenceSchema>;

export const playerSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  nationality: z.string().nullable(),
  handicapIndex: z.number(),
  scoringAverageMean: z.number(),
  scoringStdev: z.number(),
  preferredTeeBox: teeBoxPreferenceSchema,
  difficultyPreference: difficultyPreferenceSchema,
  homeCoursePar: z.number().int().nullable(),
  onboardedAt: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type Player = z.infer<typeof playerSchema>;

export const createPlayerInputSchema = z.object({
  name: z.string().min(1).max(60),
  nationality: z.string().max(3).optional(),
  handicapIndex: z.number().min(0).max(54).multipleOf(0.1),
  preferredTeeBox: teeBoxPreferenceSchema,
  difficultyPreference: difficultyPreferenceSchema,
  homeCoursePar: z.number().int().min(60).max(80).nullable().optional(),
});

export type CreatePlayerInput = z.infer<typeof createPlayerInputSchema>;

export const updatePlayerInputSchema = z
  .object({
    name: z.string().min(1).max(60),
    nationality: z.string().max(3).nullable(),
    handicapIndex: z.number().min(0).max(54).multipleOf(0.1),
    preferredTeeBox: teeBoxPreferenceSchema,
    difficultyPreference: difficultyPreferenceSchema,
    homeCoursePar: z.number().int().min(60).max(80).nullable(),
  })
  .partial();

export type UpdatePlayerInput = z.infer<typeof updatePlayerInputSchema>;

export const scoringHistoryEntrySchema = z.object({
  id: z.string().uuid(),
  playerId: z.string().uuid(),
  eventId: z.string().nullable(),
  roundNumber: z.number().int().nullable(),
  courseId: z.string(),
  teeBoxId: z.string().uuid(),
  grossStrokes: z.number().int(),
  scoreDifferential: z.number(),
  postedAt: z.string(),
});

export type ScoringHistoryEntry = z.infer<typeof scoringHistoryEntrySchema>;

export const scoringHistoryResponseSchema = z.object({
  entries: z.array(scoringHistoryEntrySchema),
});

export type ScoringHistoryResponse = z.infer<typeof scoringHistoryResponseSchema>;

export const bootstrapResponseSchema = z.object({
  tours: z.array(tourSchema),
  currentSeason: currentSeasonSummarySchema,
  schedule: z.array(eventSchema),
  courses: z.array(courseSchema),
  player: playerSchema.nullable(),
});

export type BootstrapResponse = z.infer<typeof bootstrapResponseSchema>;

export const leaderboardEntrySchema = z.object({
  competitorId: z.string(),
  competitorName: z.string(),
  isHuman: z.boolean(),
  position: z.number().int().positive(),
  status: z.enum(['active', 'cut', 'completed']),
  thruRound: z.number().int().min(0).max(4),
  todayScoreToPar: z.number().int().nullable(),
  totalScoreToPar: z.number().int(),
  totalStrokes: z.number().int(),
  rounds: z.array(z.number().int().nullable()).length(4),
  thruHole: z.number().int().min(0).max(18).default(0),
  scoreTodayToPar: z.number().int().nullable().default(null),
  currentRoundHoleScores: z.array(z.number().int()).default([]),
  /** Full pre-simulated hole scores for this round (server-authoritative). */
  currentRoundFullHoleScores: z.array(z.number().int()).default([]),
  /** Tee time slot for this competitor's group in the current round, e.g. "10:55". */
  currentRoundTeeTimeSlot: z.string().nullable().default(null),
});

export type LeaderboardEntry = z.infer<typeof leaderboardEntrySchema>;

export const playerEventStatusSchema = z.object({
  competitorId: z.string(),
  competitorName: z.string(),
  nextRoundNumber: z.number().int().min(1).max(5),
  roundsCompleted: z.number().int().min(0).max(4),
  totalScoreToPar: z.number().int(),
  status: z.enum(['active', 'cut', 'completed', 'not_qualified']),
  qualified: z.boolean(),
  qualificationReason: z.string().nullable(),
});

export type PlayerEventStatus = z.infer<typeof playerEventStatusSchema>;

export const pinPositionCodeSchema = z.enum(['easy', 'medium', 'hard', 'sunday']);
export const greenSpeedSchema = z.enum(['slow', 'medium', 'fast', 'very_fast']);
export const firmnessSchema = z.enum(['soft', 'medium', 'firm']);
export const windDirectionSchema = z.enum([
  'N',
  'NE',
  'E',
  'SE',
  'S',
  'SW',
  'W',
  'NW',
]);

export const roundSetupSchema = z.object({
  roundNumber: z.number().int().min(1).max(4),
  pinPositionLabel: z.string(),
  pinPositionCode: pinPositionCodeSchema,
  windSpeedMin: z.number().int().min(0).max(60),
  windSpeedMax: z.number().int().min(0).max(60),
  windDirection: windDirectionSchema,
  greenSpeed: greenSpeedSchema,
  greenSpeedStimp: z.number().int().min(8).max(14),
  firmness: firmnessSchema,
});

export type RoundSetup = z.infer<typeof roundSetupSchema>;

export const playingPartnerSchema = z.object({
  competitorId: z.string(),
  name: z.string(),
  handicapIndex: z.number().nullable().optional(),
});

export type PlayingPartner = z.infer<typeof playingPartnerSchema>;

export const playerRoundScheduleEntrySchema = z.object({
  roundNumber: z.number().int().min(1).max(4),
  teeTimeSlot: z.string(),
  groupNumber: z.number().int().positive(),
  playingPartners: z.array(playingPartnerSchema),
});

export type PlayerRoundScheduleEntry = z.infer<typeof playerRoundScheduleEntrySchema>;

export const playerEventStatusWithScheduleSchema = playerEventStatusSchema.extend({
  schedule: z.array(playerRoundScheduleEntrySchema),
});

export type PlayerEventStatusWithSchedule = z.infer<typeof playerEventStatusWithScheduleSchema>;

export const eventDetailSchema = z.object({
  event: eventSchema,
  course: courseSchema,
  currentRound: z.number().int().min(1).max(4),
  cutlineScoreToPar: z.number().int().nullable(),
  player: playerEventStatusWithScheduleSchema,
  leaderboard: z.array(leaderboardEntrySchema),
  roundSetups: z.array(roundSetupSchema),
  /** ISO8601 or null — when the current round was stamped started. */
  currentRoundStartedAt: z.string().nullable().default(null),
  /** 18 ints — par for each hole of the current round's tee box. */
  currentRoundHolePars: z.array(z.number().int()).length(18).default(Array(18).fill(4)),
});

export const advanceClockInputSchema = z.object({
  toWallClock: z.string().datetime().optional(),
});

export type AdvanceClockInput = z.infer<typeof advanceClockInputSchema>;

export const advanceClockResponseSchema = eventDetailSchema;

export type AdvanceClockResponse = z.infer<typeof advanceClockResponseSchema>;

export type EventDetail = z.infer<typeof eventDetailSchema>;

export const briefingResponseSchema = z.object({
  eventId: z.string(),
  currentRoundNumber: z.number().int().min(1).max(4),
  course: z.object({
    name: z.string(),
    par: z.number().int(),
    yardage: z.number().int().nullable(),
  }),
  teeBox: z.object({
    name: z.string(),
    yardage: z.number().int(),
    rating: z.number(),
    slope: z.number().int(),
  }),
  setup: roundSetupSchema,
  playerTeeTime: z.object({
    teeTimeSlot: z.string(),
    groupNumber: z.number().int().positive(),
  }),
  playingPartners: z.array(playingPartnerSchema),
  conditionsLabel: z.string(),
  conditionsModifier: z.number(),
  gsproSetupText: z.string(),
});

export type BriefingResponse = z.infer<typeof briefingResponseSchema>;

export const roundSubmissionSchema = z.object({
  strokes: z.number().int().min(45).max(140),
});

export type RoundSubmission = z.infer<typeof roundSubmissionSchema>;

export const holeSubmissionSchema = z.object({
  holeIndex: z.number().int().min(1).max(18),
  strokes: z.number().int().min(1).max(15),
});

export type HoleSubmission = z.infer<typeof holeSubmissionSchema>;

export const standingsEntrySchema = z.object({
  competitorId: z.string(),
  competitorName: z.string(),
  isHuman: z.boolean(),
  position: z.number().int().positive(),
  eventsPlayed: z.number().int().nonnegative(),
  cutsMade: z.number().int().nonnegative(),
  wins: z.number().int().nonnegative(),
  top10s: z.number().int().nonnegative(),
  points: z.number().int().nonnegative(),
  earnings: z.number().int().nonnegative(),
});

export type StandingsEntry = z.infer<typeof standingsEntrySchema>;

export const standingsResponseSchema = z.object({
  seasonId: z.string(),
  tourId: z.string(),
  tourName: z.string(),
  updatedAt: z.string().nullable(),
  leaderboard: z.array(standingsEntrySchema),
});

export type StandingsResponse = z.infer<typeof standingsResponseSchema>;

export const seasonOutcomeSchema = z.object({
  seasonId: z.string(),
  seasonYear: z.number().int(),
  tourId: z.string(),
  tourName: z.string(),
  finalPosition: z.number().int().positive(),
  totalPoints: z.number().int().nonnegative(),
  totalEarnings: z.number().int().nonnegative(),
  outcomeType: z.enum(['promoted', 'retained_card', 'retained_status', 'relegated']),
  nextTourId: z.string(),
  nextTourName: z.string(),
  completedAt: z.string(),
});

export type SeasonOutcome = z.infer<typeof seasonOutcomeSchema>;

export const careerStatusSchema = z.object({
  competitorId: z.string(),
  competitorName: z.string(),
  currentTourId: z.string(),
  currentTourName: z.string(),
  seasonYear: z.number().int(),
  currentStandingPosition: z.number().int().positive().nullable(),
  targetLine: z.number().int().positive(),
  targetDescription: z.string(),
  latestOutcome: seasonOutcomeSchema.nullable(),
});

export type CareerStatus = z.infer<typeof careerStatusSchema>;

export const eventResultEntrySchema = z.object({
  eventId: z.string(),
  eventName: z.string(),
  eventType: z.string(),
  completedAt: z.string(),
  courseName: z.string(),
  tourId: z.string(),
  tourName: z.string(),
  playerFinishPosition: z.number().int().positive(),
  playerScoreToPar: z.number().int(),
  playerEarnings: z.number().int().nonnegative(),
  playerPoints: z.number().int().nonnegative(),
  winnerName: z.string(),
  winnerScoreToPar: z.number().int(),
});

export type EventResultEntry = z.infer<typeof eventResultEntrySchema>;

export const eventResultsResponseSchema = z.object({
  seasonId: z.string(),
  seasonYear: z.number().int(),
  results: z.array(eventResultEntrySchema),
});

export type EventResultsResponse = z.infer<typeof eventResultsResponseSchema>;

export const importRecordSchema = z.object({
  id: z.string(),
  source: z.enum(['gspro_csv', 'gspro_scorecard_image', 'manual_file']),
  fileName: z.string(),
  storedPath: z.string().nullable(),
  mimeType: z.string().nullable(),
  fileSize: z.number().int().nonnegative().nullable(),
  status: z.enum(['uploaded', 'needs_review', 'parsed', 'failed']),
  parsedSummary: z.string().nullable(),
  notes: z.string().nullable(),
  createdAt: z.string(),
  parsedAt: z.string().nullable(),
});

export type ImportRecord = z.infer<typeof importRecordSchema>;

export const importListResponseSchema = z.object({
  imports: z.array(importRecordSchema),
});

export type ImportListResponse = z.infer<typeof importListResponseSchema>;

export const createImportSchema = z.object({
  source: z.enum(['gspro_csv', 'gspro_scorecard_image', 'manual_file']),
  fileName: z.string().min(1),
  notes: z.string().trim().min(1).max(500).optional(),
  storedPath: z.string().min(1),
  mimeType: z.string().trim().min(1).optional(),
  fileSize: z.number().int().nonnegative().optional(),
});

export type CreateImport = z.infer<typeof createImportSchema>;
