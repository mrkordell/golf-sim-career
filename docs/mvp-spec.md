# MVP Spec

## Product Goal

Create a solo golf career mode that makes GSPro rounds feel like part of a living professional season instead of disconnected one-off rounds.

The player controls one golfer. All other golfers are simulated. The user's real GSPro scores determine finishes, cuts made, standings, earnings, and career progression.

## Core Fantasy

The player is a touring professional trying to:

- earn promotion from Korn Ferry-style events to the PGA-style tour
- keep a tour card across seasons
- qualify for majors and elevated events
- win tournaments and build a career record
- chase season-long points standings

## Target Experience

Each event should create meaningful pressure at three levels:

- round pressure: shoot well enough to stay in contention
- event pressure: make the cut and climb the leaderboard
- season pressure: protect status and improve long-term ranking

## MVP Scope

### Included

- one-player career mode
- one active save
- one golfer profile
- 4-round stroke-play events
- 36-hole cuts for standard events
- simulated field for the rest of the leaderboard
- season schedule with event tiers
- standings by points and money
- PGA-style and Korn Ferry-style tours
- season rollover with promotion and card retention outcomes
- manual round score entry
- GSPro import research and extensible import model

### Not Included Yet

- multiplayer leagues
- hole-by-hole stat tracking
- shot-level GSPro telemetry
- live round syncing during play
- match play or alternate formats
- sponsor systems, equipment systems, or RPG mechanics
- detailed eligibility rules for every real-world tour exception

## Tours and Season Structure

### Tours

The MVP should support two primary tours:

- Korn Ferry-style developmental tour
- PGA-style main tour

This is enough to create promotion and relegation pressure without overcomplicating the ruleset.

### Seasons

Each season contains:

- a fixed calendar of events
- event tier metadata
- points distribution rules
- money payouts
- qualification results for next season

### Event Types

The schedule should tag events with a type so difficulty, field strength, and rewards can vary:

- standard event
- elevated event
- major championship
- playoff event
- Korn Ferry regular event
- Korn Ferry finals event

## Event Rules

### Standard Event Format

- 4 rounds
- one player plus simulated field
- cut after round 2
- top 65 and ties make the cut by default for PGA-style events
- Korn Ferry cut rules can initially match the same structure for simplicity

### No-Cut Events

Allowed in the model, but should not be required in the first playable version unless included in the initial schedule.

### Playoff Handling

For MVP, ties for first can be resolved without simulating extra holes:

- if player ties for first, prompt for a sudden-death playoff result or use a simple weighted simulation
- if player is not tied for first, resolve the winner via simulation

This keeps implementation simple while preserving winner resolution.

## Majors

Majors should feel distinct from regular events through:

- stronger average field strength
- more prestige in career history
- higher payout and points
- stricter qualification rules later

For MVP, qualification can be simplified to a curated rule set such as:

- defending champion
- top current season rank
- top prior season rank
- top PGA points
- special invite slots filled by simulation

The user should be able to earn entry through season performance, even if the exact real-world qualification paths are simplified.

## Career Progression

### Starting Point

Start the player on the Korn Ferry-style tour by default.

This creates a full career arc and makes promotion meaningful.

### Promotion

At the end of the Korn Ferry season:

- top finishers in standings earn PGA cards for the next season

Exact count can be configured. A practical MVP default is `30`.

### Card Retention

At the end of the PGA season:

- players above a configurable standings threshold keep status
- players below the line lose full status

Exact rule can be simplified to a season points threshold or placement cutoff.

### Relegation

Players who lose PGA status begin the next season on the Korn Ferry-style tour unless another qualification rule applies.

## Field Simulation

## Goals

The field simulation must feel believable enough that finishes carry emotional weight.

It should support:

- stronger and weaker golfers
- event strength differences
- reasonable round-to-round variance
- realistic cutline ranges
- occasional surprise leaders and collapses

### Recommended Model

Each simulated golfer has:

- base skill rating
- tour level
- current form modifier
- consistency rating
- optional course fit modifier

Each round score is generated from:

- course difficulty baseline
- golfer skill
- event tier adjustment
- variance sampled by consistency
- small pressure modifier in later rounds

This should produce distributions that resemble realistic scoring without requiring shot-level simulation.

### Simulation Guardrails

- majors should score harder than standard events on average
- stronger fields should compress the top of the leaderboard
- cutlines should generally land in believable ranges for course difficulty
- extreme outlier scores should be rare but possible

## Player Score Capture

### MVP Input Path

The player completes rounds in GSPro and enters a round score into the app.

The app then:

- records the score
- simulates the field for that round
- updates leaderboard position
- determines cut status after round 2
- settles event result after round 4

### Future Input Path

GSPro import should map onto the same underlying round record model so manual and imported scores are interchangeable.

## Standings and Records

The app should track at least:

- event finishes
- cuts made
- wins
- top 10s
- top 25s
- scoring average
- season points
- season earnings
- current tour status
- career earnings
- career wins
- major wins

## Primary Screens

### Dashboard

Shows:

- current season overview
- current tour
- next event
- recent finishes
- current standings position
- card retention or promotion line

### Schedule

Shows:

- season calendar
- event type
- course
- purse
- player result if completed

### Event Detail

Shows:

- event metadata
- course
- leaderboard by round
- cutline status
- round entry actions

### Standings

Shows:

- season points list
- season money list
- key qualification lines

### Career Profile

Shows:

- current player info
- current status
- career record
- history by season

## Product Decisions For MVP

These should remain fixed unless a stronger need appears during implementation:

- one real player only
- full 4-round events
- 36-hole cuts
- manual score entry is required even if import is later added
- realism is preferred over gamification
- field simulation is a first-class system

## Open Questions

These do not block the first implementation, but they should be decided before deeper build-out:

- exact field sizes by event type
- exact points system to mirror or approximate real tours
- how close majors should map to real qualification rules
- whether playoffs should be user-played or simulated in MVP
- whether no-cut signature events should be in season one
