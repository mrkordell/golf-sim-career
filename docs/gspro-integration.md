# GSPro Integration

## Goal

Reduce friction by pulling completed round scores from GSPro when possible, without making the product depend on GSPro integration to function.

## MVP Position

The app must work fully with manual round entry.

GSPro import is a parallel investigation track, not a blocker for the first playable version.

## Integration Strategy

Use one shared round record model for all score sources:

- manual entry
- GSPro import
- simulation

This avoids branching business logic by input type.

## Import Possibilities To Investigate

### Local Export Files

Best-case path.

Look for:

- JSON exports
- CSV exports
- saved round summaries
- local databases
- log files with round totals

If GSPro stores machine-readable results locally, the app can watch a folder or import a selected file.

### API or Plugin Hooks

If GSPro or its ecosystem exposes structured data via plugins, local APIs, or community tooling, that could support a cleaner import path.

This path may be more fragile and should only be preferred if it is well-documented and stable.

### Screen Parsing

Fallback option only.

Possible, but brittle. This should not be the primary plan.

## Investigation Checklist

1. Identify where GSPro stores completed round data on disk
2. Determine whether data includes course name, date, score, hole-by-hole values, and player identity
3. Verify whether round files are created consistently after every completed round
4. Confirm whether file names or payloads include enough identifiers to match the round to an event
5. Check whether importing course names from GSPro needs a mapping layer to internal course records

## Required Import Fields

The first version only needs enough data to complete an event round:

- player name or profile id
- course name
- round completion date
- total strokes or score to par

Useful but not required for MVP:

- hole-by-hole scoring
- tee selection
- weather or condition metadata
- driving, GIR, and putting stats

## Course Matching

The app should maintain a course mapping table because:

- Simulator Golf Tour naming may differ from GSPro naming
- users may have multiple versions of a course
- some course titles may include version tags or designer names

Recommended approach:

- internal canonical course record
- one or more external aliases per source system

## Manual Fallback Flow

If import is unavailable or fails:

1. User opens current event
2. User selects the round number
3. User enters total strokes or score to par
4. App validates the score is plausible
5. App records the round as `manual`
6. Event simulation and standings update normally

The fallback must always be fast enough that the product remains usable without automation.

## Technical Recommendation

Build import as a separate boundary with:

- a parser layer for raw GSPro source data
- a mapper layer from external payloads to internal round records
- a validation layer before commit

This keeps import work isolated from event logic and makes it easier to support future input sources.

## Decision Rule

Only prioritize GSPro integration ahead of other features if a stable, low-friction data source exists. If not, keep manual entry in front and return to import after the core career loop is fun.
