# Golf Sim Tour Career

Single-player golf career mode built around GSPro rounds, realistic tour structure, and season-long progression.

## Architecture

- `apps/api`: Bun + Fastify backend
- `apps/web`: React + Vite frontend
- `packages/shared`: shared schemas and constants
- `packages/domain`: golf logic and simulation services
- `packages/db`: Drizzle schema and database layer

## Getting Started

1. Install dependencies with `bun install`
2. Copy `.env.example` to `.env` and set `DATABASE_URL`
3. Run database migrations with `bun run db:generate` and `bun run db:migrate` (re-run `db:migrate` after pulling — the Player + Handicap migration adds `players`, `course_tee_boxes`, and `player_scoring_history` tables)
4. Start the API with `bun run dev:api`
5. Start the web app with `bun run dev:web`

Default local ports:

- web: `http://localhost:3000`
- api: `http://localhost:3001`

Database:

- the API requires `DATABASE_URL`
- event state and submitted rounds are now persisted in Postgres
- restarting the API no longer resets the current event
- the included Docker Compose setup exposes Postgres on `localhost:5433`

Player onboarding:

- the app expects a single player row; on a fresh DB `GET /api/player` returns `404 { code: 'PLAYER_NOT_FOUND' }` and `bootstrap.player` is `null`
- `POST /api/player` with `{ name, handicapIndex, preferredTeeBox, difficultyPreference, ... }` creates the player and derives initial scoring μ/σ from the first course's Championship tee box
- subsequent updates go through `PATCH /api/player`; posted rounds appear via `GET /api/player/scoring-history`

Import uploads:

- uploaded import files are stored under `storage/imports/`
- imports are recorded in the `imports` table with source, mime type, file size, and stored path
- CSV imports can now be processed into a basic parsed summary and header preview
- scorecard-image imports require OCR tooling; without `tesseract` installed they fail with a clear parser note
- imports can be processed via the UI or `POST /api/imports/:importId/process`

Frontend API behavior:

- by default, the web app calls same-origin `/api/*`
- local Vite dev proxies `/api/*` to `http://localhost:3001`
- set `VITE_API_BASE_URL` only when the API lives on a different host or origin

## Vision

Turn backyard sim golf into a long-form tour career:

- play real rounds in GSPro
- bring scores into the app
- compete against a simulated field
- survive 36-hole cuts
- earn points, money, and status
- progress between Korn Ferry and PGA-style tours
- qualify for majors and chase season goals

The first release should feel realistic, playable, and sticky before it tries to model every edge case from real-world golf.

## MVP

The MVP is a solo career mode with:

- one created golfer
- one active season
- a realistic tour calendar
- 4-round stroke-play events
- 36-hole cuts in standard events
- simulated leaderboards and final fields
- season-long points and earnings
- tour card retention and promotion/relegation
- manual score entry with a GSPro import path designed in from the start

## Docs

- `docs/mvp-spec.md`: product rules, gameplay loop, and feature scope
- `docs/data-model.md`: initial entities and relationships
- `docs/gspro-integration.md`: import strategy and investigation plan

## Product Principles

- Realistic over arcadey, but simplified where realism adds too much complexity early
- Every event should create tension: make the cut, improve position, protect status
- Manual entry must always remain a usable fallback even if GSPro import is added
- Field simulation quality is core product value, not a background detail

## Suggested Build Order

1. Define static season schedule and event metadata
2. Build core data model and persistence
3. Build event simulation engine and cutline logic
4. Build manual round entry flow
5. Build leaderboard, standings, and career dashboard
6. Add season rollover and tour status logic
7. Investigate and integrate GSPro import
