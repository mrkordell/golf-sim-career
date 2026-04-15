type SimulatedRoundInput = {
  baseSkill: number;
  consistency: number;
  courseDifficulty: number;
  pressure: number;
  par: number;
};

export * from './handicap';
export * from './field-simulation';
export * from './conditions';
export * from './round-setup';
export * from './hole-pars';
export * from './hole-distribution';
export * from './round-clock';
export * from './leaderboard-reveal';

export function simulateRoundScore(input: SimulatedRoundInput) {
  const performanceBaseline = input.par + input.courseDifficulty - input.baseSkill;
  const variance = (1 - input.consistency) * 6;
  const noise = (Math.random() * 2 - 1) * variance;
  const pressureAdjustment = input.pressure * 0.75;

  return Math.round(performanceBaseline + noise + pressureAdjustment);
}
