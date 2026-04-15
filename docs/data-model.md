# Data Model

## Design Notes

The model should support both manual and imported player rounds. Imported GSPro data should write into the same round-level records as manual entry.

The first version should optimize for clarity over over-generalization.

## Core Entities

### PlayerProfile

Represents the single human-controlled golfer.

Fields:

- `id`
- `name`
- `createdAt`
- `handedness` optional
- `homeCourse` optional
- `currentTourId`
- `currentSeasonId`
- `careerEarnings`
- `careerWins`
- `careerMajorWins`
- `careerCutsMade`
- `careerEventsPlayed`

### Tour

Represents a competition tier.

Fields:

- `id`
- `name`
- `slug`
- `level` where lower is stronger, for example `1` for PGA and `2` for Korn Ferry
- `defaultFieldSize`
- `defaultCutRule`

### Season

Represents one year of competition for one tour structure.

Fields:

- `id`
- `year`
- `status` such as `upcoming`, `active`, `completed`
- `startsAt`
- `endsAt`

### Event

Represents a scheduled tournament.

Fields:

- `id`
- `seasonId`
- `tourId`
- `name`
- `slug`
- `eventType`
- `courseId`
- `fieldSize`
- `cutRule`
- `purse`
- `pointsProfileId`
- `startsAt`
- `endsAt`
- `isMajor`
- `isElevated`
- `status` such as `scheduled`, `in_progress`, `completed`

### Course

Represents a playable venue, usually sourced from Simulator Golf Tour listings.

Fields:

- `id`
- `name`
- `source`
- `sourceUrl`
- `gsproCourseName` optional
- `par`
- `yardage` optional
- `difficultyRating` optional
- `tourIds` optional if some courses are tour-specific

### EventEntry

Represents a golfer in an event. This should support both the player and simulated golfers.

Fields:

- `id`
- `eventId`
- `competitorId`
- `isHuman`
- `status` such as `active`, `cut`, `wd`, `completed`
- `startPosition` optional
- `finishPosition` optional
- `totalScoreToPar`
- `earnings`
- `pointsAwarded`

### Competitor

Represents a golfer in the system, either human or simulated.

Fields:

- `id`
- `name`
- `type` such as `human` or `simulated`
- `tourLevel`
- `baseSkill`
- `consistency`
- `form`
- `preferredCourseTypes` optional
- `isActive`

### Round

Represents one score for one event entry.

Fields:

- `id`
- `eventId`
- `eventEntryId`
- `roundNumber` from `1` to `4`
- `strokes`
- `scoreToPar`
- `sourceType` such as `manual`, `gspro_import`, or `simulation`
- `sourceReference` optional
- `completedAt`

### RoundImport

Tracks import jobs or imported source files.

Fields:

- `id`
- `eventId`
- `eventEntryId`
- `provider` such as `gspro`
- `externalRoundId` optional
- `filePath` optional
- `rawPayload` optional
- `importedAt`
- `status`

### StandingsSnapshot

Stores computed season standings after an event completes.

Fields:

- `id`
- `seasonId`
- `tourId`
- `eventId`
- `competitorId`
- `points`
- `earnings`
- `position`
- `updatedAt`

### SeasonOutcome

Stores end-of-season status outcomes for competitors.

Fields:

- `id`
- `seasonId`
- `competitorId`
- `endingTourId`
- `nextSeasonTourId`
- `outcomeType` such as `promoted`, `retained_card`, `relegated`, `qualified_major`
- `notes` optional

### Player

Represents the human user. MVP expects exactly one row but schema is multi-player ready.

Fields:

- `id` uuid
- `name`
- `nationality` optional (ISO country code, flavor only)
- `handicapIndex` numeric(3,1), 0.0–54.0
- `scoringAverageMean` numeric(4,2), rolling μ
- `scoringStdev` numeric(3,2), rolling σ
- `preferredTeeBox` one of `tips`, `championship`, `member`, `forward`
- `difficultyPreference` one of `grinder`, `contender`, `legend`
- `homeCoursePar` optional
- `onboardedAt`, `createdAt`, `updatedAt`

### CourseTeeBox

Per-tee USGA rating/slope/par for a course. Authoritative par lives here; `courses.par` is a reference default.

Fields:

- `id` uuid
- `courseId` FK → `courses.id` (cascade delete)
- `name` e.g. "Championship", "Member"
- `yardage`
- `rating` numeric(4,1)
- `slope` integer (55–155, typical 113–140)
- `par`
- unique on `(courseId, name)`

### PlayerScoringHistory

Append-only log feeding the rolling handicap calculation.

Fields:

- `id` uuid
- `playerId` FK → `players.id` (cascade delete)
- `eventId` optional FK → `events.id` (null for casual rounds)
- `roundNumber` optional
- `courseId` FK → `courses.id`
- `teeBoxId` FK → `course_tee_boxes.id`
- `grossStrokes`
- `scoreDifferential` numeric(4,1), computed `(gross − rating) × 113 / slope`
- `postedAt`
- index on `(playerId, postedAt desc)` for the "last 20" query

## Relationships

- one `Season` has many `Event`
- one `Tour` has many `Event`
- one `Course` can host many `Event`
- one `Event` has many `EventEntry`
- one `Competitor` can have many `EventEntry`
- one `EventEntry` has up to four `Round` records in stroke-play events
- one completed `Event` produces many `StandingsSnapshot` rows
- one completed `Season` can produce many `SeasonOutcome` rows
- one `Course` has many `CourseTeeBox`
- one `Player` has many `PlayerScoringHistory` entries
- one `CourseTeeBox` is referenced by many `PlayerScoringHistory` entries

## Computed Views

These do not need to be stored initially if the app can derive them cheaply:

- current leaderboard for an event
- projected cutline after partial rounds
- player career summary
- card retention line and promotion line

## Constraints

- one human `Competitor` for MVP
- one `Round` per `eventEntryId` plus `roundNumber`
- one `EventEntry` per `eventId` plus `competitorId`
- `Round.sourceType` must distinguish simulation from user-entered data
- `SeasonOutcome` should only be created once the season is finalized

## Recommended First Persistence Shape

If building quickly, start with a relational model in SQLite or Postgres.

That gives:

- clean event and standings relationships
- easy future migration to a hosted app
- straightforward querying for leaderboards and season history
