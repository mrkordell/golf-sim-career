import type { Player, StandingsEntry } from '@golf-sim/shared';

import { Chip } from '../primitives/Chip';
import { SeasonStatLine } from './SeasonStatLine';
import { TrophyCase } from './TrophyCase';

type PlayerHeroProps = {
  competitorName: string;
  tourName: string;
  year: number;
  human: StandingsEntry | null;
  player: Player | null;
};

export function PlayerHero({
  competitorName,
  tourName,
  year,
  human,
  player,
}: PlayerHeroProps) {
  const name = player?.name ?? competitorName;
  return (
    <section
      className="bg-surface-1 border-b border-hairline"
      style={{ minHeight: '280px' }}
    >
      <div className="max-w-[1360px] mx-auto px-6 py-10 flex flex-wrap items-start justify-between gap-8">
        <div className="flex-1 min-w-[260px]">
          <Chip className="mb-4">{tourName}</Chip>
          <div className="flex flex-wrap items-end gap-4">
            <h1 className="text-5xl font-semibold text-ink-primary tracking-tight">
              {name}
            </h1>
            {player ? (
              <span className="tabular text-sm text-ink-tertiary pb-2">
                HCP {player.handicapIndex.toFixed(1)}
                {player.nationality ? ` · ${player.nationality}` : ''}
              </span>
            ) : null}
          </div>
          <p className="text-sm text-ink-tertiary mt-2 uppercase tracking-[0.14em]">
            Rookie Season · {year}
          </p>
          <div className="mt-4">
            <SeasonStatLine
              starts={human?.eventsPlayed ?? 0}
              cuts={human?.cutsMade ?? 0}
              wins={human?.wins ?? 0}
              earnings={human?.earnings ?? 0}
            />
          </div>
        </div>
        <div className="pt-2">
          <p className="text-[11px] uppercase tracking-[0.14em] text-ink-tertiary mb-3">
            Trophy Case
          </p>
          <TrophyCase wins={human?.wins ?? 0} top10s={human?.top10s ?? 0} />
        </div>
      </div>
    </section>
  );
}
