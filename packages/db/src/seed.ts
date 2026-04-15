import { createRng, defaultHolePars, sampleNormal } from '@golf-sim/domain';

import type { CompetitorRecord, CourseRecord, EventRecord, SeasonRecord, TourRecord } from './schema';

export type CourseTeeBoxSeed = {
  courseId: string;
  name: string;
  yardage: number;
  rating: string;
  slope: number;
  par: number;
  holePars: number[];
};

export const PLAYER_COMPETITOR_ID = 'player-1';
export const PLAYER_NAME = 'Tony';

export const tourSeed: TourRecord[] = [
  {
    id: 'pga-tour',
    name: 'PGA Tour',
    slug: 'pga-tour',
    level: 1,
    defaultFieldSize: 156,
    defaultCutRule: 'top_65_and_ties_after_36_holes',
  },
  {
    id: 'korn-ferry-tour',
    name: 'Korn Ferry Tour',
    slug: 'korn-ferry-tour',
    level: 2,
    defaultFieldSize: 156,
    defaultCutRule: 'top_65_and_ties_after_36_holes',
  },
];

export const seasonSeed: SeasonRecord = {
  id: 'season-2026',
  year: 2026,
  status: 'active',
  startsAt: new Date('2026-01-08T00:00:00.000Z'),
  endsAt: new Date('2026-09-20T00:00:00.000Z'),
};

export const courseSeed: CourseRecord[] = [
  {
    id: 'great-abaco-classic',
    name: 'The Abaco Club',
    source: 'simulator-golf-tour',
    sourceUrl: 'https://simulatorgolftour.com/courses',
    gsproCourseName: 'The Abaco Club',
    par: 72,
    yardage: 7442,
    difficultyRating: 1.8,
  },
  {
    id: 'lecom-suncoast-classic',
    name: 'Lakewood National Commander',
    source: 'simulator-golf-tour',
    sourceUrl: 'https://simulatorgolftour.com/courses',
    gsproCourseName: 'Lakewood National - Commander',
    par: 72,
    yardage: 7113,
    difficultyRating: 1.2,
  },
  {
    id: 'astara-chile-classic',
    name: 'Prince of Wales Country Club',
    source: 'simulator-golf-tour',
    sourceUrl: 'https://simulatorgolftour.com/courses',
    gsproCourseName: 'Prince of Wales Country Club',
    par: 72,
    yardage: 7015,
    difficultyRating: 1.4,
  },
  {
    id: 'the-players',
    name: 'TPC Sawgrass',
    source: 'simulator-golf-tour',
    sourceUrl: 'https://simulatorgolftour.com/courses',
    gsproCourseName: 'TPC Sawgrass',
    par: 72,
    yardage: 7256,
    difficultyRating: 2.3,
  },
  {
    id: 'masters-tournament',
    name: 'Augusta National',
    source: 'simulator-golf-tour',
    sourceUrl: 'https://simulatorgolftour.com/courses',
    gsproCourseName: 'Augusta National',
    par: 72,
    yardage: 7545,
    difficultyRating: 2.6,
  },
];

// Reasonable USGA-style defaults per existing course.
// Championship: rating ≈ par + 0.4, slope 130.
// Member: rating ≈ par − 1.6, slope 125, slightly shorter yardage.
export const courseTeeBoxSeed: CourseTeeBoxSeed[] = courseSeed.flatMap((course) => [
  {
    courseId: course.id,
    name: 'Championship',
    yardage: course.yardage ?? 7200,
    rating: (course.par + 0.4).toFixed(1),
    slope: 130,
    par: course.par,
    holePars: defaultHolePars(course.par),
  },
  {
    courseId: course.id,
    name: 'Member',
    yardage: Math.max((course.yardage ?? 7200) - 400, 5800),
    rating: (course.par - 1.6).toFixed(1),
    slope: 125,
    par: course.par,
    holePars: defaultHolePars(course.par),
  },
]);

function stableSeed(input: string): string {
  // Deterministic hex-ish token so reseeds remain stable across runs.
  let h1 = 0x811c9dc5;
  let h2 = 0xdeadbeef;
  for (let i = 0; i < input.length; i += 1) {
    h1 = Math.imul(h1 ^ input.charCodeAt(i), 16777619) >>> 0;
    h2 = Math.imul(h2 ^ input.charCodeAt(i), 2246822519) >>> 0;
  }
  return `${h1.toString(16).padStart(8, '0')}-${h2.toString(16).padStart(8, '0')}`;
}

const rawEventSeed: Array<Omit<EventRecord, 'simulationSeed' | 'conditionsModifier' | 'conditionsLabel'>> = [
  {
    id: 'event-bahamas-great-abaco-classic',
    seasonId: 'season-2026',
    tourId: 'korn-ferry-tour',
    courseId: 'great-abaco-classic',
    name: 'The Bahamas Great Abaco Classic',
    slug: 'the-bahamas-great-abaco-classic',
    eventType: 'korn_ferry_regular',
    status: 'scheduled',
    fieldSize: 156,
    purse: 1000000,
    startsAt: new Date('2026-01-08T00:00:00.000Z'),
    endsAt: new Date('2026-01-11T00:00:00.000Z'),
    isMajor: false,
    isElevated: false,
  },
  {
    id: 'event-lecom-suncoast-classic',
    seasonId: 'season-2026',
    tourId: 'korn-ferry-tour',
    courseId: 'lecom-suncoast-classic',
    name: 'LECOM Suncoast Classic',
    slug: 'lecom-suncoast-classic',
    eventType: 'korn_ferry_regular',
    status: 'scheduled',
    fieldSize: 156,
    purse: 1100000,
    startsAt: new Date('2026-02-12T00:00:00.000Z'),
    endsAt: new Date('2026-02-15T00:00:00.000Z'),
    isMajor: false,
    isElevated: false,
  },
  {
    id: 'event-astara-chile-classic',
    seasonId: 'season-2026',
    tourId: 'korn-ferry-tour',
    courseId: 'astara-chile-classic',
    name: 'Astara Chile Classic',
    slug: 'astara-chile-classic',
    eventType: 'korn_ferry_regular',
    status: 'scheduled',
    fieldSize: 156,
    purse: 1000000,
    startsAt: new Date('2026-03-12T00:00:00.000Z'),
    endsAt: new Date('2026-03-15T00:00:00.000Z'),
    isMajor: false,
    isElevated: false,
  },
  {
    id: 'event-the-players-championship',
    seasonId: 'season-2026',
    tourId: 'pga-tour',
    courseId: 'the-players',
    name: 'THE PLAYERS Championship',
    slug: 'the-players-championship',
    eventType: 'elevated',
    status: 'scheduled',
    fieldSize: 144,
    purse: 25000000,
    startsAt: new Date('2026-03-19T00:00:00.000Z'),
    endsAt: new Date('2026-03-22T00:00:00.000Z'),
    isMajor: false,
    isElevated: true,
  },
  {
    id: 'event-masters-tournament',
    seasonId: 'season-2026',
    tourId: 'pga-tour',
    courseId: 'masters-tournament',
    name: 'Masters Tournament',
    slug: 'masters-tournament',
    eventType: 'major',
    status: 'scheduled',
    fieldSize: 96,
    purse: 20000000,
    startsAt: new Date('2026-04-09T00:00:00.000Z'),
    endsAt: new Date('2026-04-12T00:00:00.000Z'),
    isMajor: true,
    isElevated: true,
  },
  {
    id: 'event-fedex-st-jude-championship',
    seasonId: 'season-2026',
    tourId: 'pga-tour',
    courseId: 'the-players',
    name: 'FedEx St. Jude Championship',
    slug: 'fedex-st-jude-championship',
    eventType: 'playoff',
    status: 'scheduled',
    fieldSize: 70,
    purse: 20000000,
    startsAt: new Date('2026-08-13T00:00:00.000Z'),
    endsAt: new Date('2026-08-16T00:00:00.000Z'),
    isMajor: false,
    isElevated: true,
  },
  {
    id: 'event-tour-championship',
    seasonId: 'season-2026',
    tourId: 'pga-tour',
    courseId: 'masters-tournament',
    name: 'TOUR Championship',
    slug: 'tour-championship',
    eventType: 'playoff',
    status: 'scheduled',
    fieldSize: 30,
    purse: 25000000,
    startsAt: new Date('2026-08-27T00:00:00.000Z'),
    endsAt: new Date('2026-08-30T00:00:00.000Z'),
    isMajor: false,
    isElevated: true,
  },
];

export const eventSeed: EventRecord[] = rawEventSeed.map((event) => ({
  ...event,
  conditionsModifier: '0.00',
  conditionsLabel: 'Calm',
  simulationSeed: stableSeed(`${event.id}:${event.startsAt.getUTCFullYear()}`),
}));

const simulatedCompetitorNames = [
  'Mason Reed',
  'Evan Cole',
  'Hudson Price',
  'Noah Mercer',
  'Carter Wells',
  'Owen Brooks',
  'Liam Foster',
  'Wyatt Dean',
  'Logan Hayes',
  'Gavin Rhodes',
  'Luke Bennett',
  'Caleb Sutton',
  'Eli Porter',
  'Nolan Grant',
  'Parker Shaw',
  'Austin Blake',
  'Dylan Reeves',
  'Ryder Collins',
  'Colin Pierce',
  'Trent Lawson',
  'Bryce Maddox',
  'Sawyer Flynn',
  'Jace Hollis',
  'Beckett Quinn',
  'Preston Miles',
  'Micah Boone',
  'Declan Hart',
  'Silas Vaughn',
  'Grayson Burke',
  'Roman Keene',
  'Asher Tate',
  'Jude Harmon',
  'Harrison Lane',
  'Emmett Cross',
  'Weston Kerr',
  'Tyler Finch',
  'Bennett Snow',
  'Cole Ramsey',
  'Aiden Holt',
  'Isaac Grady',
  'Miles Donovan',
  'Camden Lowe',
  'Brooks Callahan',
  'Hunter Wallace',
  'Jack Nolan',
  'Nate Rollins',
  'Spencer Greer',
  'Graham Duffy',
  'Levi Calloway',
  'Tucker Briggs',
  'Brady Henson',
  'Connor Driscoll',
  'Elliot Crane',
  'Rhett Bishop',
  'Zachary Kemp',
  'Hayes Monroe',
  'Kieran Abbott',
  'Jordan Salter',
  'Grant Holloway',
  'Malcolm Casey',
  'Trevor Gannon',
  'Shane Baxter',
  'Alec Whitman',
  'Dawson Kirby',
  'Ian Mercer',
  'Brendan Pike',
  'Gage Carver',
  'Corey Dalton',
  'Seth Ramsey',
  'Joel Atkins',
  'Rory Sweeney',
  'Milo Carr',
  'Adrian Cooke',
  'Blake Jamison',
  'Simon Lovell',
  'Quentin Marsh',
  'Nico Barrett',
  'Ethan Farrow',
  'Jonah Ellis',
  'Finn Carlin',
];

/**
 * Skill rating distribution (scratch-equivalent; lower is better):
 *   PGA Tour — Normal(-2.5, 1.8), clamped [-8, +4]
 *   Korn Ferry — Normal(+0.5, 2.0), clamped [-4, +8]
 *
 * Variance defaults to 3.0, tightened to 2.2 for the top 20 of each tour
 * by skill. Form defaults to 1.0 (neutral). Uses a fixed RNG so reseeds
 * are stable.
 */
function generateSkillRatings(): Array<{ index: number; tour: 'pga' | 'kft'; skill: number }> {
  const rng = createRng('competitor-skill-distribution-v1');
  const raw: Array<{ index: number; tour: 'pga' | 'kft'; skill: number }> = [];

  for (let i = 0; i < simulatedCompetitorNames.length; i += 1) {
    const isPga = i < 40;
    const draw = isPga ? sampleNormal(-2.5, 1.8, rng) : sampleNormal(0.5, 2.0, rng);
    const clamped = isPga
      ? Math.min(Math.max(draw, -8), 4)
      : Math.min(Math.max(draw, -4), 8);
    raw.push({
      index: i + 1,
      tour: isPga ? 'pga' : 'kft',
      skill: Math.round(clamped * 10) / 10,
    });
  }

  return raw;
}

const skillDraws = generateSkillRatings();

const pgaRanked = [...skillDraws.filter((d) => d.tour === 'pga')].sort(
  (a, b) => a.skill - b.skill,
);
const kftRanked = [...skillDraws.filter((d) => d.tour === 'kft')].sort(
  (a, b) => a.skill - b.skill,
);

const tightVarianceIds = new Set<number>([
  ...pgaRanked.slice(0, 20).map((d) => d.index),
  ...kftRanked.slice(0, 20).map((d) => d.index),
]);

export const competitorSeed: CompetitorRecord[] = [
  {
    id: PLAYER_COMPETITOR_ID,
    name: PLAYER_NAME,
    type: 'human',
    tourLevel: 2,
    baseSkill: 0,
    consistency: 1,
    form: 1.0,
    isActive: true,
    skillRating: '0.0',
    variance: '3.00',
  },
  ...simulatedCompetitorNames.map((name, index) => {
    const competitorIndex = index + 1;
    const draw = skillDraws[index];
    const isPgaProfile = draw.tour === 'pga';
    const tight = tightVarianceIds.has(competitorIndex);

    return {
      id: `sim-${competitorIndex}`,
      name,
      type: 'simulated',
      tourLevel: isPgaProfile ? 1 : 2,
      // Legacy engine fields retained for backward compatibility with
      // the older simulateRoundScore path; field simulation now reads
      // skillRating/variance/form instead.
      baseSkill: -draw.skill, // legacy convention: higher = better
      consistency: isPgaProfile ? 0.68 : 0.56,
      form: 1.0,
      isActive: true,
      skillRating: draw.skill.toFixed(1),
      variance: tight ? '2.20' : '3.00',
    } satisfies CompetitorRecord;
  }),
];
