import type { LeaderboardEntry, PlayingPartner } from '@golf-sim/shared';

import { ScoreValue } from '../../primitives/ScoreValue';
import { holeParFor, holeParPrefix } from './holeMath';

type GroupPlayer = {
  competitorId: string;
  name: string;
  isHuman: boolean;
};

type GroupScorecardProps = {
  coursePar: number;
  currentHole: number;
  human: LeaderboardEntry;
  partners: PlayingPartner[];
  leaderboard: LeaderboardEntry[];
};

function scoreCellClass(strokes: number, par: number) {
  const delta = strokes - par;
  if (delta <= -2) return 'text-gold-500 font-semibold';
  if (delta === -1) return 'text-under-par font-semibold';
  if (delta === 0) return 'text-ink-primary';
  return 'text-over-par';
}

function ScorecardRow({
  player,
  entry,
  coursePar,
  currentHole,
}: {
  player: GroupPlayer;
  entry: LeaderboardEntry | undefined;
  coursePar: number;
  currentHole: number;
}) {
  const scores = entry?.currentRoundHoleScores ?? [];
  const thruHole = entry?.thruHole ?? 0;
  const totalStrokes = scores.reduce((a, b) => a + b, 0);
  const parPrefix = holeParPrefix(coursePar, scores.length);
  const toPar = scores.length > 0 ? totalStrokes - parPrefix : null;

  const nameClass = player.isHuman
    ? 'font-semibold text-ink-primary'
    : 'text-ink-primary';
  const rowClass = player.isHuman
    ? 'bg-surface-2 border-l-2 border-brand-500'
    : 'border-l-2 border-transparent';

  return (
    <tr className={rowClass}>
      <th
        scope="row"
        className={`sticky left-0 z-[1] bg-inherit px-3 py-2 text-left text-sm whitespace-nowrap ${nameClass}`}
      >
        {player.name}
      </th>
      {Array.from({ length: 18 }, (_, i) => {
        const holeNumber = i + 1;
        const par = holeParFor(coursePar, holeNumber);
        const strokes = scores[i];
        const isCurrent = holeNumber === currentHole;
        const isRevealed = holeNumber <= thruHole;
        const baseCell = `px-2 py-2 text-center text-sm font-mono tabular-nums border-l border-hairline ${
          isCurrent ? 'bg-brand-500/10' : ''
        }`;
        if (isRevealed && typeof strokes === 'number') {
          return (
            <td key={holeNumber} className={baseCell}>
              <span className={scoreCellClass(strokes, par)}>{strokes}</span>
            </td>
          );
        }
        return (
          <td key={holeNumber} className={baseCell}>
            <span className="text-ink-tertiary">·</span>
          </td>
        );
      })}
      <td className="px-3 py-2 text-right text-sm border-l border-hairline">
        <ScoreValue value={toPar} className="font-semibold" />
      </td>
    </tr>
  );
}

export function GroupScorecard({
  coursePar,
  currentHole,
  human,
  partners,
  leaderboard,
}: GroupScorecardProps) {
  const humanPlayer: GroupPlayer = {
    competitorId: human.competitorId,
    name: `${human.competitorName} (You)`,
    isHuman: true,
  };
  const partnerPlayers: GroupPlayer[] = partners.map((p) => ({
    competitorId: p.competitorId,
    name: p.name,
    isHuman: false,
  }));

  const players = [humanPlayer, ...partnerPlayers];

  return (
    <div className="card-surface p-0 overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-surface-3">
            <th
              scope="col"
              className="sticky left-0 z-[2] bg-surface-3 px-3 py-2 text-left text-[11px] uppercase tracking-[0.14em] text-ink-tertiary"
            >
              Player
            </th>
            {Array.from({ length: 18 }, (_, i) => {
              const holeNumber = i + 1;
              const isCurrent = holeNumber === currentHole;
              return (
                <th
                  key={holeNumber}
                  scope="col"
                  className={`px-2 py-2 text-center text-[11px] uppercase tracking-[0.14em] border-l border-hairline ${
                    isCurrent ? 'text-brand-400 bg-brand-500/10' : 'text-ink-tertiary'
                  }`}
                >
                  {holeNumber}
                </th>
              );
            })}
            <th
              scope="col"
              className="px-3 py-2 text-right text-[11px] uppercase tracking-[0.14em] text-ink-tertiary border-l border-hairline"
            >
              Today
            </th>
          </tr>
        </thead>
        <tbody>
          {players.map((player) => {
            const entry = leaderboard.find((l) => l.competitorId === player.competitorId);
            return (
              <ScorecardRow
                key={player.competitorId}
                player={player}
                entry={entry}
                coursePar={coursePar}
                currentHole={currentHole}
              />
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
