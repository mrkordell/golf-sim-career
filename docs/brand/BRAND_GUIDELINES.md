# Brand Guidelines

**Product codename during development:** `golf-sim-tour-career`
**Recommended product name:** **Fairway & Co.** — used throughout this document.

---

## 0. How to read this document

This is the source of truth for visual and verbal identity. It is opinionated on purpose. Every value is a token; every token has a reason. If you find yourself reaching for an arbitrary hex, rem, or pixel value that is not defined here, stop and either (a) use the nearest token or (b) propose an addition to the system.

The north star is simple: **the prestige of Augusta and the PGA TOUR, delivered with the clarity of a modern tech product.** We are editorial where it earns attention, utilitarian where it saves time, and never cluttered.

---

## 1. Naming

### 1.1 Candidates considered

1. **Fairway & Co.** *(recommended)*
    An ampersand wordmark in the tradition of heritage American sporting goods houses (Abercrombie & Fitch, Smith & Wesson, Dean & Deluca). Signals craft, lineage, and a "house of golf" under which products, tours, and seasons can live. The ampersand is a typographic gift — it becomes a logomark.

2. **Meridian Golf**
    Evokes longitude lines on a course map, the "meridian" of a tournament leaderboard, and the quiet confidence of a luxury watch brand. Strong if we ever expand beyond golf. Weaker heritage signal than option 1.

3. **Cradle** *(codename `Cradle Tour`)*
    Golf's "Home of Golf" is St Andrews; a "cradle" is where careers are made. Evocative, short, ownable. Risk: abstract — requires more marketing lift to anchor in golf.

### 1.2 Recommendation

**Fairway & Co.** Rationale: it reads as a real-world institution the moment you see it, which is exactly the positioning we want against PGA TOUR and Masters references. It gives us a house structure (`Fairway & Co. Tour`, `Fairway & Co. Career`, `Fairway & Co. Majors`) and an owned glyph — the ampersand — that can do logomark duty without a literal golf icon.

### 1.3 Wordmark direction

- **Primary wordmark:** `Fairway & Co.` set in **GT Sectra** (or **Canela** as alt), regular weight, optical size display, tracking `-0.01em`.
- **Logomark:** the ampersand `&` isolated in the same face, set inside a **crest** (see §6). The ampersand is the brand's signature glyph. Treat it with the reverence Nike treats its swoosh — never redraw, never skew, never outline.
- **Lockups:**
  - *Horizontal:* `[crest] Fairway & Co.`
  - *Stacked:* crest above wordmark, centered, 24px gap.
  - *Monogram:* crest alone, for favicons, app icons, scorecard corners.
- **Minimum sizes:** wordmark 96px wide on screen; crest 24px (favicon: a simplified 16px variant with the ampersand only and no inner rule).
- **Clear space:** equal to the cap-height of the wordmark on all sides. Non-negotiable.

### 1.4 Product sub-brands

Sub-brands use the wordmark plus a setter in **Söhne** uppercase, tracked `+0.12em`:

    FAIRWAY & CO.  ——  TOUR
    FAIRWAY & CO.  ——  CAREER
    FAIRWAY & CO.  ——  MAJORS

The em-dash separator is a **2px** rule, not two hyphens.

---

## 2. Voice & Tone

We sound like the best golf broadcast you have ever heard, written down. Authoritative, quiet, never shouting. We trust the audience to care about the details — because they do.

### 2.1 Principles

1. **Earned prestige, not inherited.** We describe what happened. We do not tell the user it was epic. The writing is the opposite of hype; the moment does the work.
2. **Clarity first, poetry second.** A scorecard is never ambiguous. A recap can be.
3. **Names are sacred.** Players, courses, holes, clubs — spell them, capitalize them, and never abbreviate unless space demands.
4. **Numbers are characters.** "-7 through 12" is a sentence. Let numbers carry narrative weight.
5. **No exclamation points.** Ever. If the moment deserves one, the writing has already failed.

### 2.2 Do / Don't

| Do | Don't |
|---|---|
| "Rahm closes with a 66 to take it by two." | "RAHM WINS! Incredible finish!!" |
| "Saturday, the moving day." | "It's go time on Saturday!" |
| "Your career begins on the Korn Ferry." | "Ready to crush it, rookie???" |
| "Windy. 14 mph gusting to 22, out of the south-southwest." | "Yikes, windy day!" |
| "T-4, -9" | "Tied for fourth at nine under par!" (in dense data contexts) |

### 2.3 Microcopy patterns

- **Empty states:** one sentence of context, one action. Never apologize.
  *"No rounds yet. Tee off to begin your season."*
- **Errors:** name what happened, name what to do, in that order.
  *"We couldn't save your round. Retry, or keep playing — your strokes are safe locally."*
- **Confirmations:** past-tense, specific.
  *"Round saved. 71, -1, at Pebble Beach."*

---

## 3. Color System

We are deliberately avoiding the default Augusta-green monoculture. Our primary is a deep, slightly-blue **Tournament Green** that reads as prestige without being cliché. Our secondary accent — the thing that makes the brand feel fresh and modern — is a warm **Flag Red** reserved exclusively for the pin, live state, and winning moments.

### 3.1 Core palette (tokens)

All tokens follow `--fw-{role}-{scale}`. Scale is `50–900` for neutrals and primary, `400/500/600` for accents.

#### Brand

| Token | Hex | Use |
|---|---|---|
| `--fw-green-900` | `#0E2A24` | Display text on cream, deep UI surfaces |
| `--fw-green-800` | `#13382F` | Primary brand, headers, crest fill |
| `--fw-green-700` | `#1B4A3E` | Hover state on primary |
| `--fw-green-600` | `#2C6B59` | Secondary buttons, links on light |
| `--fw-green-500` | `#4A8A77` | Data viz, positive deltas |
| `--fw-green-100` | `#E4EEE9` | Subtle tinted surface |
| `--fw-green-50`  | `#F1F6F3` | Tinted backgrounds |

#### Flag (accent — use sparingly)

| Token | Hex | Use |
|---|---|---|
| `--fw-flag-600` | `#B1271F` | Primary accent: live dot, leader indicator, pin on maps |
| `--fw-flag-500` | `#D13A2F` | Hover/press for flag-600 |
| `--fw-flag-100` | `#FBE6E3` | Live-state backgrounds, critical alert tint |

*Rule: no surface, no button, no border is ever Flag Red unless it represents live, leader, winner, or cut-line. Treat it like the pin on the green — rare, and therefore meaningful.*

#### Neutrals (paper & ink)

We use a warm, off-white **Linen** rather than pure white. This single choice does more to differentiate us from tech-generic UIs than any other.

| Token | Hex | Use |
|---|---|---|
| `--fw-linen-50`  | `#FAF7F1` | App background (primary surface) |
| `--fw-linen-100` | `#F3EEE4` | Card background, subtle elevation |
| `--fw-linen-200` | `#E8E1D2` | Dividers, rules, scorecard grids |
| `--fw-ink-900`   | `#0B0B0A` | Display text |
| `--fw-ink-800`   | `#1C1C1A` | Body text |
| `--fw-ink-600`   | `#4A4A46` | Secondary text |
| `--fw-ink-500`   | `#6E6E68` | Tertiary text, metadata |
| `--fw-ink-400`   | `#9A9A94` | Disabled text |
| `--fw-ink-200`   | `#CFCFC8` | Disabled surfaces |

#### Gold (prestige accent)

Reserved for trophies, majors, career milestones. Not a button color.

| Token | Hex | Use |
|---|---|---|
| `--fw-gold-600` | `#A8873B` | Majors badge, trophy icon, career milestones |
| `--fw-gold-400` | `#D4B168` | Hover on gold |
| `--fw-gold-100` | `#F5EDD6` | Tinted badge backgrounds |

#### Semantic (data & state)

| Token | Hex | Meaning |
|---|---|---|
| `--fw-under` | `#B1271F` | Under par (in scoring contexts — yes, red is negative, per broadcast convention) |
| `--fw-even`  | `#1C1C1A` | Par |
| `--fw-over`  | `#2C6B59` | Over par (green, per broadcast convention) |
| `--fw-info`  | `#2F5D8A` | Informational chips |
| `--fw-warn`  | `#8A5B15` | Weather warnings, cut-line alerts |
| `--fw-success` | `#2C6B59` | Confirmations |
| `--fw-error` | `#9E1B14` | Destructive |

*The under/over convention intentionally inverts typical UI semantics. In golf, red is good. We honor the sport.*

### 3.2 Contrast & accessibility

- Body text (`--fw-ink-800` on `--fw-linen-50`): **16.8:1** — AAA.
- Secondary text (`--fw-ink-600` on `--fw-linen-50`): **7.9:1** — AAA.
- Primary button (`--fw-linen-50` text on `--fw-green-800`): **11.2:1** — AAA.
- Flag-600 on linen: **5.6:1** — AA for text ≥14px bold or ≥18px regular. Do not use Flag-600 for long-form body copy.

All interactive elements must meet **AA** minimum. Data-viz tokens must be distinguishable to deuteranopes — we validate with Stark on every new chart.

### 3.3 Elevation (light mode)

We use shadow **and** a faint warm-toned border. Shadows alone feel tech-floaty; borders alone feel flat.

| Token | Shadow | Border |
|---|---|---|
| `--fw-elev-0` | none | `1px solid var(--fw-linen-200)` |
| `--fw-elev-1` | `0 1px 2px rgba(14, 42, 36, 0.06), 0 1px 1px rgba(14, 42, 36, 0.04)` | `1px solid var(--fw-linen-200)` |
| `--fw-elev-2` | `0 4px 12px rgba(14, 42, 36, 0.08), 0 2px 4px rgba(14, 42, 36, 0.04)` | `1px solid var(--fw-linen-200)` |
| `--fw-elev-3` | `0 12px 32px rgba(14, 42, 36, 0.10), 0 4px 8px rgba(14, 42, 36, 0.04)` | `1px solid var(--fw-linen-200)` |

---

## 4. Typography

Type is how we sound. We use a three-family system: a display serif for editorial authority, a neutral grotesque for UI, and a monospace for scores and tabular data.

### 4.1 Families

| Role | Family | Fallback stack |
|---|---|---|
| **Display / Editorial** | **GT Sectra** | `"GT Sectra", "Canela", "Source Serif Pro", Georgia, serif` |
| **UI / Body** | **Söhne** (Buch / Kräftig / Halbfett) | `"Söhne", "Inter", -apple-system, "Segoe UI", system-ui, sans-serif` |
| **Mono / Tabular** | **GT America Mono** | `"GT America Mono", "JetBrains Mono", "SF Mono", ui-monospace, monospace` |

*If budget precludes licensed faces, the open-source substitution is: **Fraunces** (display), **Inter** (UI), **JetBrains Mono** (mono). The system is designed to survive this swap without visual regression.*

### 4.2 Type scale

Base is **16px** (`1rem`). Scale is a modified **1.25 (major third)** for UI, **1.333 (perfect fourth)** for editorial/display. Line-height is ratio-based, not fixed.

| Token | Size | Line-height | Weight | Tracking | Use |
|---|---|---|---|---|---|
| `--fw-text-display-2xl` | `4.5rem` / 72px | `1.02` | Sectra 400 | `-0.02em` | Hero, tournament names |
| `--fw-text-display-xl`  | `3.5rem` / 56px | `1.04` | Sectra 400 | `-0.02em` | Section heroes |
| `--fw-text-display-lg`  | `2.75rem` / 44px | `1.08` | Sectra 400 | `-0.015em` | Page titles |
| `--fw-text-display-md`  | `2rem` / 32px | `1.15` | Sectra 400 | `-0.01em` | Card heroes |
| `--fw-text-h1` | `2rem` / 32px | `1.2` | Söhne 600 | `-0.01em` | UI H1 |
| `--fw-text-h2` | `1.5rem` / 24px | `1.25` | Söhne 600 | `-0.005em` | UI H2 |
| `--fw-text-h3` | `1.25rem` / 20px | `1.3` | Söhne 600 | `0` | UI H3 |
| `--fw-text-body-lg` | `1.125rem` / 18px | `1.55` | Söhne 400 | `0` | Long-form body |
| `--fw-text-body` | `1rem` / 16px | `1.5` | Söhne 400 | `0` | Default body |
| `--fw-text-body-sm` | `0.875rem` / 14px | `1.45` | Söhne 400 | `0` | Dense UI |
| `--fw-text-caption` | `0.75rem` / 12px | `1.4` | Söhne 500 | `+0.02em` | Metadata, labels |
| `--fw-text-eyebrow` | `0.6875rem` / 11px | `1` | Söhne 600 uppercase | `+0.14em` | Section labels (broadcast chyron) |
| `--fw-text-tabular-lg` | `2rem` / 32px | `1` | GT America Mono 500 | `-0.02em` | Featured scores |
| `--fw-text-tabular` | `1rem` / 16px | `1` | GT America Mono 500 | `0` | Leaderboard scores |
| `--fw-text-tabular-sm` | `0.875rem` / 14px | `1` | GT America Mono 500 | `0` | Scorecard cells |

### 4.3 Rules of use

- **Display serif only for nouns that matter.** Tournament names, player names in hero contexts, pull-quotes, trophy plates. Never for UI chrome.
- **Söhne owns the interface.** Every button, nav item, form label, toast.
- **Mono owns numbers that compare.** Leaderboards, scorecards, strokes gained tables. Never use proportional figures in a scoring column — tabular mono or nothing.
- **Eyebrows are broadcast chyrons.** Use them as the visual rhythm of the app. `R3 • SAT • MOVING DAY` is an eyebrow. It is never a sentence.
- **Never mix weights in the same line** except with intentional contrast (e.g., `600` name followed by `400` detail).
- **Optical kerning on**, `font-feature-settings: "ss01", "cv11", "tnum"` for Söhne; `"tnum", "lnum"` wherever numbers appear.

---

## 5. Spacing, Grid & Layout

### 5.1 Spacing scale (8px base, with 4px half-step for dense data)

| Token | px | Use |
|---|---|---|
| `--fw-space-0`  | 0   | reset |
| `--fw-space-1`  | 4   | icon-to-text, tabular cells |
| `--fw-space-2`  | 8   | chip padding, tight stacks |
| `--fw-space-3`  | 12  | form field interior |
| `--fw-space-4`  | 16  | default gap, card padding small |
| `--fw-space-5`  | 24  | card padding, section internal |
| `--fw-space-6`  | 32  | card-to-card |
| `--fw-space-7`  | 48  | section spacing |
| `--fw-space-8`  | 64  | page rhythm |
| `--fw-space-9`  | 96  | editorial breathing room |
| `--fw-space-10` | 128 | hero vertical |

### 5.2 Radius

Deliberately restrained. Golf's heritage artifacts (scorecards, yardage books, crests) are rectilinear. We are too.

| Token | px | Use |
|---|---|---|
| `--fw-radius-sm` | 4  | chips, tags, small inputs |
| `--fw-radius-md` | 8  | buttons, inputs, cards |
| `--fw-radius-lg` | 12 | large cards, modals |
| `--fw-radius-xl` | 16 | hero cards, full-bleed panels |
| `--fw-radius-full` | 9999 | avatars, live dots |

Nothing larger than 16px. The pillowy iOS-14 look is not us.

### 5.3 Grid

- **12-column**, 72rem max content width (`1152px`).
- **Gutter:** `--fw-space-5` (24px) at ≥1024px, `--fw-space-4` (16px) below.
- **Page margin:** `--fw-space-7` (48px) at ≥1280px, `--fw-space-5` (24px) at 768–1279px, `--fw-space-4` (16px) <768px.
- **Breakpoints:** `sm 640` / `md 768` / `lg 1024` / `xl 1280` / `2xl 1536`.
- **Editorial layouts** may use a 6-column variant with wider gutters (`--fw-space-6`) for feature stories and course reveals.

### 5.4 Motif: the Scorecard Grid

Our signature layout device is the scorecard: a horizontally ruled, monospaced-numeric grid with **2px** warm borders (`--fw-linen-200`), held between two heavier rules (`2px solid --fw-ink-900`) top and bottom. Every leaderboard, round summary, and stat table descends from this motif.

---

## 6. Iconography & Heritage Motifs

### 6.1 Icon system

- **Size:** `16 / 20 / 24` px. Default `20`.
- **Stroke:** `1.5px`, rounded caps, rounded joins.
- **Grid:** icons drawn on a 24px grid with a 2px keyline padding.
- **Style:** line-first, geometric, **never duotone**. Filled variants only for toggles (favorited, followed).
- **Set:** we extend **Phosphor** (regular weight) as the base — its geometry matches our radii and its line weight our stroke. We add custom icons for: pin-flag, tee, fairway, bunker, green, scorecard, yardage-book, crest, trophy, driver, iron, wedge, putter.

### 6.2 Heritage motifs — the signature library

These are the brand's visual voice. Use them with restraint; one per screen is often enough.

1. **The Crest.** A shield with a rope-twist border, a rule halfway down, the ampersand `&` above, course-or-tour name in eyebrow type below. Used as a mark of authority — tournament headers, trophy pages, career page hero.
2. **The Pin Flag.** A flat triangular flag on a 1.5px staff. The flag fills `--fw-flag-600`. Used as the universal icon for "live," "hole," "pin position."
3. **The Scorecard.** See §5.4. Typographic, not illustrative.
4. **The Topographic Map.** Course renders use **single-weight contour lines** (0.75px, `--fw-ink-400`) with fairway tint (`--fw-green-50`), bunker (`--fw-linen-100`), green (`--fw-green-100`), water (`--fw-info` at 40% alpha). Never photographic; always drawn. Think yardage book, not satellite.
5. **The Broadcast Chyron.** An eyebrow label, left-aligned, preceded by a 2px rule of the player's / tournament's accent color. Used to introduce content blocks.
6. **The Rope.** A 2px horizontal rule with a single 4px square cap on each end — the gallery rope. Used as the section divider in editorial layouts.

### 6.3 Photography & imagery

- **Photography:** natural light, low saturation, wide shots that leave space for type. Never the mid-swing cliché. Prefer: the empty tee box at dawn, the caddie's hands on a towel, the scoreboard before a round, players from behind walking up the 18th.
- **Illustrative courses:** always the topographic style in §6.2.4. Consistency here is what makes the app feel like one thing.

---

## 7. Component Primitives

Specs are implementation-ready. All tokens referenced are defined above.

### 7.1 Button

**Anatomy:** label (Söhne 500, 14/20), optional leading icon (20px), padding, radius, border, shadow.

| Variant | Background | Text | Border | Shadow | Height | Padding-x |
|---|---|---|---|---|---|---|
| **Primary** | `--fw-green-800` | `--fw-linen-50` | none | `--fw-elev-1` | 40 | `--fw-space-5` |
| **Secondary** | `--fw-linen-50` | `--fw-ink-900` | `1px solid --fw-ink-900` | none | 40 | `--fw-space-5` |
| **Tertiary (ghost)** | transparent | `--fw-green-800` | none | none | 40 | `--fw-space-4` |
| **Destructive** | `--fw-error` | `--fw-linen-50` | none | `--fw-elev-1` | 40 | `--fw-space-5` |

**Sizes:** `sm 32 / md 40 / lg 48` px height. Padding-x scales `16 / 24 / 32`.
**States:**
- *Hover:* background shifts one token darker (primary → `--fw-green-900`); secondary gets `--fw-linen-100` fill.
- *Active:* `translateY(1px)`, shadow removed.
- *Focus:* **2px** `--fw-green-600` ring, **2px** offset. Never suppress focus.
- *Disabled:* 40% opacity, no shadow, `cursor: not-allowed`.

**Rules:** one primary per view. Never a primary next to another primary. Never Flag Red as a button color.

### 7.2 Card

- **Surface:** `--fw-linen-50` or `--fw-linen-100` (never pure white).
- **Border:** `1px solid --fw-linen-200`.
- **Radius:** `--fw-radius-lg` (12px).
- **Padding:** `--fw-space-5` (24px) default; `--fw-space-6` (32px) for hero cards.
- **Shadow:** `--fw-elev-1` at rest, `--fw-elev-2` on hover if interactive.
- **Structure:** eyebrow → title → body → meta. Always that order.

### 7.3 Leaderboard Row

The most important component we ship. Specced with obsession.

**Layout (desktop, grid-template-columns):**

    36px  |  32px    |  1fr     |  64px   |  64px    |  64px   |  64px
    POS   |  MOVE    |  PLAYER  |  TODAY  |  THRU    |  TOTAL  |  R4

- **Row height:** 56px. Leader row 64px.
- **Row padding-x:** `--fw-space-5`.
- **Divider:** `1px solid --fw-linen-200` between rows.
- **POS:** GT America Mono 500, 14px, `--fw-ink-800`. Ties prefixed `T`.
- **MOVE:** 12px caret, `--fw-green-600` up / `--fw-flag-600` down / `--fw-ink-400` no change.
- **PLAYER:** Söhne 500, 16px, `--fw-ink-900`, followed on a second line by 12px `--fw-ink-500` country/flag.
- **TODAY / TOTAL:** GT America Mono 500, 16px. **Under par colored `--fw-under` (red)**. Par: `--fw-ink-800`. Over par: `--fw-over` (green).
- **THRU:** GT America Mono 400, 14px, `--fw-ink-600`. "F" when finished. Active hole marker: a 6px `--fw-flag-600` pin-flag glyph prefixed to the number.
- **Leader:** 2px left border in `--fw-flag-600`, row height 64px, `--fw-text-tabular-lg` for TOTAL.
- **Cut line:** a dashed `1.5px` rule in `--fw-ink-400` between rows, with a left-aligned eyebrow label `CUT — +3`.
- **Hover:** row background `--fw-linen-100`.
- **Mobile:** collapse to POS / PLAYER / TOTAL, swipe-reveal THRU/TODAY.

### 7.4 Stat Display

For strokes-gained, driving distance, career totals.

- **Eyebrow:** `STROKES GAINED: APPROACH` in `--fw-text-eyebrow`, `--fw-ink-500`.
- **Primary value:** `--fw-text-display-md`, GT Sectra **when descriptive**, GT America Mono **when comparable**. (Trophy totals = Sectra. Rankings = Mono.)
- **Delta:** `--fw-text-body-sm`, mono, with a 12px caret. Under convention applies.
- **Sparkline (optional):** 1.5px stroke, `--fw-green-600`, no fill, no dots except current.

### 7.5 Scorecard

- **Outer rules:** `2px solid --fw-ink-900` top and bottom.
- **Inner rules:** `1px solid --fw-linen-200`.
- **Header row:** `--fw-text-eyebrow` on `--fw-linen-100` background, 32px tall.
- **Hole numbers / yardages:** GT America Mono 500, 14px.
- **Player score cell:** 40px square; GT America Mono 500, 16px; under-par scores get a **circle** (1.5px, `--fw-under`), eagles get a **double circle**, bogeys get a **square** (1.5px, `--fw-over`), doubles get a **double square**. This is the ancient scorecard convention. We keep it.
- **OUT / IN / TOT columns:** `--fw-linen-100` background, weight 600.

### 7.6 Input

- **Height:** 40px (md), 48px (lg).
- **Background:** `--fw-linen-50`.
- **Border:** `1px solid --fw-ink-400`.
- **Radius:** `--fw-radius-md`.
- **Padding-x:** `--fw-space-4`.
- **Text:** `--fw-text-body`, `--fw-ink-900`.
- **Placeholder:** `--fw-ink-500`.
- **Focus:** border `--fw-green-700`, 2px ring `--fw-green-600` at 30% alpha, 2px offset.
- **Label:** above input, `--fw-text-caption` uppercase with `+0.08em` tracking, `--fw-ink-600`.

### 7.7 Chip / Tag

- **Height:** 24px.
- **Padding-x:** `--fw-space-2`.
- **Radius:** `--fw-radius-sm`.
- **Text:** `--fw-text-caption`.
- **Variants:** neutral (`--fw-linen-100` / `--fw-ink-800`), live (`--fw-flag-100` / `--fw-flag-600` with a pulsing 6px dot), majors (`--fw-gold-100` / `--fw-gold-600`).

### 7.8 Navigation

- **Top bar:** 64px tall, `--fw-linen-50` with a 1px bottom border `--fw-linen-200`. Logo left, nav center, account right. Nav items: `--fw-text-body-sm`, 500 weight. Active item: 2px bottom border `--fw-green-800`, no fill.
- **Section tabs:** broadcast-style — a 2px rule sits beneath the full tab strip in `--fw-linen-200`, and the active tab overpaints a 2px rule in `--fw-green-800`. No pills, no backgrounds.

---

## 8. Motion

Motion exists to teach the user what just happened. Never to show off, never to entertain.

### 8.1 Principles

1. **Under 240ms for UI feedback.** If it lasts longer, it had better be conveying distance.
2. **Ease, don't bounce.** Golf is gravity, not rubber.
3. **Motion on the thing that changed.** Don't animate the parent to draw attention to the child.
4. **Respect `prefers-reduced-motion`.** All non-essential motion reduces to opacity-only fade ≤100ms.

### 8.2 Duration tokens

| Token | ms | Use |
|---|---|---|
| `--fw-dur-1` | 80 | hover color shift |
| `--fw-dur-2` | 160 | button press, chip fade |
| `--fw-dur-3` | 240 | card enter, tab switch |
| `--fw-dur-4` | 400 | modal enter, page section reveal |
| `--fw-dur-5` | 600 | scorecard roll-in, leaderboard sort |

### 8.3 Easing tokens

| Token | Curve | Use |
|---|---|---|
| `--fw-ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | default |
| `--fw-ease-enter`    | `cubic-bezier(0, 0, 0, 1)` | enter |
| `--fw-ease-exit`     | `cubic-bezier(0.4, 0, 1, 1)` | exit |
| `--fw-ease-editorial`| `cubic-bezier(0.16, 1, 0.3, 1)` | hero reveals, trophy presentations |

### 8.4 Signature motions

- **Leaderboard re-rank:** rows translate vertically to new positions over `--fw-dur-5` with `--fw-ease-editorial`. Score text cross-fades over `--fw-dur-3`. Never slide horizontally.
- **Live dot:** 2-second ease-in-out pulse, `opacity: 1 → 0.4 → 1`. Never a scale pulse (too busy).
- **Score change:** the score cell flashes `--fw-flag-100` (under) or `--fw-green-100` (over) for 400ms, then fades.
- **Page transition:** content fades at `--fw-dur-3`; chrome (nav, eyebrows) is stable and does not animate.

---

## 9. Accessibility Commitments

- **Contrast:** AA minimum, AAA for body copy. Tested on every PR.
- **Focus:** visible, 2px minimum, 2px offset, never suppressed.
- **Target size:** 40×40 minimum for any tap target.
- **Motion:** honors `prefers-reduced-motion`.
- **Semantics:** leaderboards are `<table>`, scorecards are `<table>`, not divs. Broadcast chyrons are not headings.
- **Color independence:** under/over par is always also indicated by sign (+/-) and shape (circle/square), never color alone.
- **Screen reader:** live state announces as "Live, round 3, hole 12," not "red dot."

---

## 10. Implementation Notes

### 10.1 CSS variables root

Ship all tokens as CSS custom properties under `:root`. Use the `--fw-` prefix without exception. Theme switching is done by reassigning tokens on a `[data-theme]` selector — not by duplicating component CSS.

### 10.2 Tailwind

Extend, don't override. Map:

    colors.fw.green.{50..900}, colors.fw.linen.*, colors.fw.ink.*, colors.fw.flag.*, colors.fw.gold.*
    fontFamily.display / sans / mono
    fontSize.fw-* (each token above)
    spacing.fw-{0..10}
    borderRadius.fw-{sm,md,lg,xl}
    boxShadow.fw-elev-{1,2,3}
    transitionDuration.fw-{1..5}
    transitionTimingFunction.fw-{standard,enter,exit,editorial}

Prefer `@apply` in component CSS over inline-class soup, per house standards (§2, project CLAUDE.md).

### 10.3 Dark mode (future)

Light is first-class and ships first. Dark mode is a documented roadmap item, not a v1 deliverable. When built, it inverts linen → a warm charcoal (`#15130F`), preserves Flag Red exactly, and darkens Tournament Green by two steps. Do not anticipate it in v1 by hedging color choices.

---

## 11. Quick-Reference Cheat Sheet

    Primary:            --fw-green-800    #13382F
    Surface:            --fw-linen-50     #FAF7F1
    Text:               --fw-ink-800      #1C1C1A
    Accent (rare):      --fw-flag-600     #B1271F
    Prestige (rarer):   --fw-gold-600     #A8873B

    Display face:       GT Sectra
    UI face:            Söhne
    Data face:          GT America Mono

    Grid:               12-col, 1152 max, 24 gutter
    Radius ceiling:     16px
    Motion ceiling:     600ms (leaderboard re-rank only)
    Under par:          red      Over par:    green

    One primary button per view.
    One Flag Red per screen (almost always).
    One serif display moment per section.
    Never an exclamation point.

---

*Fairway & Co. — the house of the game.*
