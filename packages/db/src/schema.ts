import { sql } from 'drizzle-orm';
import {
  boolean,
  doublePrecision,
  foreignKey,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

export const tours = pgTable('tours', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull(),
  level: integer('level').notNull(),
  defaultFieldSize: integer('default_field_size').notNull(),
  defaultCutRule: text('default_cut_rule').notNull(),
});

export const seasons = pgTable('seasons', {
  id: text('id').primaryKey(),
  year: integer('year').notNull(),
  status: text('status').notNull(),
  startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
  endsAt: timestamp('ends_at', { withTimezone: true }).notNull(),
});

export const courses = pgTable('courses', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  source: text('source').notNull(),
  sourceUrl: text('source_url').notNull(),
  gsproCourseName: text('gspro_course_name'),
  // Default/reference par; authoritative par-per-tee lives on course_tee_boxes.
  par: integer('par').notNull(),
  yardage: integer('yardage'),
  difficultyRating: doublePrecision('difficulty_rating').notNull(),
});

export const courseTeeBoxes = pgTable(
  'course_tee_boxes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    courseId: text('course_id').notNull(),
    name: text('name').notNull(),
    yardage: integer('yardage').notNull(),
    rating: numeric('rating', { precision: 4, scale: 1 }).notNull(),
    slope: integer('slope').notNull(),
    par: integer('par').notNull(),
    holePars: jsonb('hole_pars').notNull().default(sql`'[]'::jsonb`),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    courseNameUnique: uniqueIndex('course_tee_boxes_course_name_idx').on(
      table.courseId,
      table.name,
    ),
    courseFk: foreignKey({
      columns: [table.courseId],
      foreignColumns: [courses.id],
    }).onDelete('cascade'),
  }),
);

export const players = pgTable('players', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  nationality: text('nationality'),
  handicapIndex: numeric('handicap_index', { precision: 3, scale: 1 }).notNull(),
  scoringAverageMean: numeric('scoring_average_mean', {
    precision: 4,
    scale: 2,
  }).notNull(),
  scoringStdev: numeric('scoring_stdev', { precision: 3, scale: 2 }).notNull(),
  preferredTeeBox: text('preferred_tee_box').notNull().default('championship'),
  difficultyPreference: text('difficulty_preference').notNull().default('grinder'),
  homeCoursePar: integer('home_course_par'),
  onboardedAt: timestamp('onboarded_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const playerScoringHistory = pgTable(
  'player_scoring_history',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    playerId: uuid('player_id').notNull(),
    eventId: text('event_id'),
    roundNumber: integer('round_number'),
    courseId: text('course_id').notNull(),
    teeBoxId: uuid('tee_box_id').notNull(),
    grossStrokes: integer('gross_strokes').notNull(),
    scoreDifferential: numeric('score_differential', {
      precision: 4,
      scale: 1,
    }).notNull(),
    postedAt: timestamp('posted_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    playerPostedIdx: index('player_scoring_history_player_posted_idx').on(
      table.playerId,
      sql`${table.postedAt} desc`,
    ),
    playerFk: foreignKey({
      columns: [table.playerId],
      foreignColumns: [players.id],
    }).onDelete('cascade'),
    courseFk: foreignKey({
      columns: [table.courseId],
      foreignColumns: [courses.id],
    }),
    teeBoxFk: foreignKey({
      columns: [table.teeBoxId],
      foreignColumns: [courseTeeBoxes.id],
    }),
  }),
);

export const competitors = pgTable('competitors', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  type: text('type').notNull(),
  tourLevel: integer('tour_level').notNull(),
  baseSkill: doublePrecision('base_skill').notNull(),
  consistency: doublePrecision('consistency').notNull(),
  form: doublePrecision('form').notNull().default(1.0),
  isActive: boolean('is_active').notNull(),
  skillRating: numeric('skill_rating', { precision: 3, scale: 1 })
    .notNull()
    .default('0.0'),
  variance: numeric('variance', { precision: 3, scale: 2 })
    .notNull()
    .default('3.0'),
});

export const events = pgTable('events', {
  id: text('id').primaryKey(),
  seasonId: text('season_id').notNull(),
  tourId: text('tour_id').notNull(),
  courseId: text('course_id').notNull(),
  name: text('name').notNull(),
  slug: text('slug').notNull(),
  eventType: text('event_type').notNull(),
  status: text('status').notNull(),
  fieldSize: integer('field_size').notNull(),
  purse: integer('purse').notNull(),
  startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
  endsAt: timestamp('ends_at', { withTimezone: true }).notNull(),
  isMajor: boolean('is_major').notNull(),
  isElevated: boolean('is_elevated').notNull(),
  conditionsModifier: numeric('conditions_modifier', { precision: 3, scale: 2 })
    .notNull()
    .default('0.0'),
  conditionsLabel: text('conditions_label').notNull().default('Calm'),
  simulationSeed: text('simulation_seed').notNull().default(''),
});

export const eventEntries = pgTable(
  'event_entries',
  {
    id: text('id').primaryKey(),
    eventId: text('event_id').notNull(),
    competitorId: text('competitor_id').notNull(),
    isHuman: boolean('is_human').notNull(),
    status: text('status').notNull(),
    startPosition: integer('start_position'),
    finishPosition: integer('finish_position'),
    totalScoreToPar: integer('total_score_to_par').notNull().default(0),
    earnings: integer('earnings').notNull().default(0),
    pointsAwarded: integer('points_awarded').notNull().default(0),
  },
  (table) => ({
    eventCompetitorUnique: uniqueIndex('event_entries_event_competitor_idx').on(
      table.eventId,
      table.competitorId,
    ),
    eventFk: foreignKey({ columns: [table.eventId], foreignColumns: [events.id] }),
    competitorFk: foreignKey({ columns: [table.competitorId], foreignColumns: [competitors.id] }),
  }),
);

export const rounds = pgTable(
  'rounds',
  {
    eventId: text('event_id').notNull(),
    eventEntryId: text('event_entry_id').notNull(),
    roundNumber: integer('round_number').notNull(),
    strokes: integer('strokes').notNull(),
    scoreToPar: integer('score_to_par').notNull(),
    holeScores: jsonb('hole_scores'),
    sourceType: text('source_type').notNull(),
    sourceReference: text('source_reference'),
    source: text('source').notNull().default('simulated'),
    completedAt: timestamp('completed_at', { withTimezone: true }).notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.eventEntryId, table.roundNumber] }),
    eventFk: foreignKey({ columns: [table.eventId], foreignColumns: [events.id] }),
    eventEntryFk: foreignKey({ columns: [table.eventEntryId], foreignColumns: [eventEntries.id] }),
    eventRoundCompetitorIdx: index('rounds_event_round_entry_idx').on(
      table.eventId,
      table.roundNumber,
      table.eventEntryId,
    ),
  }),
);

export const standingsSnapshots = pgTable(
  'standings_snapshots',
  {
    id: text('id').primaryKey(),
    seasonId: text('season_id').notNull(),
    tourId: text('tour_id').notNull(),
    eventId: text('event_id').notNull(),
    competitorId: text('competitor_id').notNull(),
    position: integer('position').notNull(),
    eventsPlayed: integer('events_played').notNull(),
    cutsMade: integer('cuts_made').notNull(),
    wins: integer('wins').notNull(),
    top10s: integer('top_10s').notNull(),
    points: integer('points').notNull(),
    earnings: integer('earnings').notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
  },
  (table) => ({
    eventSnapshotUnique: uniqueIndex('standings_snapshots_event_competitor_idx').on(
      table.eventId,
      table.competitorId,
    ),
    seasonFk: foreignKey({ columns: [table.seasonId], foreignColumns: [seasons.id] }),
    eventFk: foreignKey({ columns: [table.eventId], foreignColumns: [events.id] }),
    competitorFk: foreignKey({ columns: [table.competitorId], foreignColumns: [competitors.id] }),
  }),
);

export const seasonOutcomes = pgTable(
  'season_outcomes',
  {
    id: text('id').primaryKey(),
    seasonId: text('season_id').notNull(),
    tourId: text('tour_id').notNull(),
    competitorId: text('competitor_id').notNull(),
    finalPosition: integer('final_position').notNull(),
    totalPoints: integer('total_points').notNull(),
    totalEarnings: integer('total_earnings').notNull(),
    outcomeType: text('outcome_type').notNull(),
    nextTourId: text('next_tour_id').notNull(),
    completedAt: timestamp('completed_at', { withTimezone: true }).notNull(),
  },
  (table) => ({
    seasonCompetitorUnique: uniqueIndex('season_outcomes_season_tour_competitor_idx').on(
      table.seasonId,
      table.tourId,
      table.competitorId,
    ),
    seasonFk: foreignKey({ columns: [table.seasonId], foreignColumns: [seasons.id] }),
    competitorFk: foreignKey({ columns: [table.competitorId], foreignColumns: [competitors.id] }),
  }),
);

export const eventRounds = pgTable(
  'event_rounds',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    eventId: text('event_id').notNull(),
    roundNumber: integer('round_number').notNull(),
    pinPositionLabel: text('pin_position_label').notNull(),
    pinPositionCode: text('pin_position_code').notNull(),
    windSpeedMin: integer('wind_speed_min').notNull(),
    windSpeedMax: integer('wind_speed_max').notNull(),
    windDirection: text('wind_direction').notNull(),
    greenSpeed: text('green_speed').notNull(),
    greenSpeedStimp: integer('green_speed_stimp').notNull(),
    firmness: text('firmness').notNull(),
    teeTimeSlot: text('tee_time_slot').notNull(),
    groupNumber: integer('group_number').notNull(),
    playingPartnerIds: jsonb('playing_partner_ids').notNull(),
    startedAt: timestamp('started_at', { withTimezone: false }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    eventRoundUnique: uniqueIndex('event_rounds_event_round_idx').on(
      table.eventId,
      table.roundNumber,
    ),
    eventIdx: index('event_rounds_event_idx').on(table.eventId),
    eventFk: foreignKey({
      columns: [table.eventId],
      foreignColumns: [events.id],
    }).onDelete('cascade'),
  }),
);

export const imports = pgTable('imports', {
  id: text('id').primaryKey(),
  source: text('source').notNull(),
  fileName: text('file_name').notNull(),
  storedPath: text('stored_path'),
  mimeType: text('mime_type'),
  fileSize: integer('file_size'),
  status: text('status').notNull(),
  parsedSummary: text('parsed_summary'),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  parsedAt: timestamp('parsed_at', { withTimezone: true }),
});

export type TourRecord = typeof tours.$inferSelect;
export type SeasonRecord = typeof seasons.$inferSelect;
export type CourseRecord = typeof courses.$inferSelect;
export type CompetitorRecord = typeof competitors.$inferSelect;
export type EventRecord = typeof events.$inferSelect;
export type EventEntryRecord = typeof eventEntries.$inferSelect;
export type RoundRecord = typeof rounds.$inferSelect;
export type StandingsSnapshotRecord = typeof standingsSnapshots.$inferSelect;
export type SeasonOutcomeRecord = typeof seasonOutcomes.$inferSelect;
export type ImportRecord = typeof imports.$inferSelect;
export type PlayerRecord = typeof players.$inferSelect;
export type CourseTeeBoxRecord = typeof courseTeeBoxes.$inferSelect;
export type PlayerScoringHistoryRecord = typeof playerScoringHistory.$inferSelect;
export type EventRoundRecord = typeof eventRounds.$inferSelect;
