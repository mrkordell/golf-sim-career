import type { EventResultEntry } from '@golf-sim/shared';
import { Link } from '@tanstack/react-router';

import { formatMoney } from '../../lib/format';
import { ProgressBar } from '../primitives/ProgressBar';
import type { SeasonRegionData } from './hooks/useCareerHubData';

type Props = {
  season: SeasonRegionData;
};

function finishTone(result: EventResultEntry): string {
  const pos = result.playerFinishPosition;
  if (pos === 1) return 'bg-gold-500 text-surface-0';
  if (pos <= 10) return 'bg-brand-500 text-surface-0';
  if (pos > 70) return 'bg-surface-3 text-ink-tertiary';
  return 'bg-surface-2 text-ink-primary border border-hairline';
}

function FinishChip({ result }: { result: EventResultEntry }) {
  return (
    <Link
      to="/events/$eventId/recap"
      params={{ eventId: result.eventId }}
      title={`${result.eventName} · T${result.playerFinishPosition}`}
      className="focus-ring inline-flex items-center justify-center h-6 min-w-[28px] px-2 rounded-full text-[11px] font-semibold tabular-nums hover:opacity-90"
    >
      <span className={`inline-flex items-center justify-center h-6 min-w-[28px] px-2 rounded-full ${finishTone(result)}`}>
        {result.playerFinishPosition}
      </span>
    </Link>
  );
}

/**
 * Season strip: card standing progress on the left, last-5 result chips in
 * the middle, points + earnings tiles on the right. Always visible at the
 * bottom of the Career Hub.
 */
export function SeasonStrip({ season }: Props) {
  const position = season.cardPosition;
  const isSafe = position !== null && position <= season.safeLine;

  return (
    <section
      aria-label="Season"
      className="card-surface p-5 grid grid-cols-1 md:grid-cols-[minmax(0,2fr)_minmax(0,1.5fr)_minmax(0,2fr)] gap-5 items-center"
    >
      <Link
        to="/standings"
        className="focus-ring flex flex-col gap-2 rounded-md p-1 -m-1 hover:bg-surface-2/40 transition-colors"
      >
        <div className="flex items-baseline justify-between">
          <span className="text-[11px] uppercase tracking-[0.18em] text-ink-tertiary">
            Tour Card
          </span>
          <span className="text-sm text-ink-primary tabular-nums">
            #{position ?? '—'} of {season.safeLine}
            {position !== null ? (
              <span className={`ml-2 text-xs ${isSafe ? 'text-brand-400' : 'text-cut-line'}`}>
                {isSafe ? 'Safe' : 'Bubble'}
              </span>
            ) : null}
          </span>
        </div>
        <ProgressBar position={position ?? 1} safeLine={season.safeLine} />
        <span className="text-[11px] text-ink-tertiary tabular-nums">
          {season.eventsRemaining} event{season.eventsRemaining === 1 ? '' : 's'} left
        </span>
      </Link>

      <div className="flex flex-col gap-2">
        <span className="text-[11px] uppercase tracking-[0.18em] text-ink-tertiary">
          Last 5
        </span>
        <div className="flex flex-wrap items-center gap-1.5 min-h-[24px]">
          {season.lastFive.length === 0 ? (
            <span className="text-xs text-ink-tertiary">No results yet</span>
          ) : (
            season.lastFive.map((result) => (
              <FinishChip key={result.eventId} result={result} />
            ))
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-[11px] uppercase tracking-[0.18em] text-ink-tertiary">
            Points
          </span>
          <span className="text-2xl font-mono tabular-nums text-ink-primary">
            {season.points.toLocaleString()}
          </span>
          <span className="text-[11px] text-ink-tertiary tabular-nums">
            {season.pointsRank !== null
              ? `#${season.pointsRank}${season.fieldSize ? ` of ${season.fieldSize}` : ''}`
              : '—'}
          </span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-[11px] uppercase tracking-[0.18em] text-ink-tertiary">
            Earnings
          </span>
          <span className="text-2xl font-mono tabular-nums text-ink-primary">
            {formatMoney(season.earnings)}
          </span>
          <span className="text-[11px] text-ink-tertiary tabular-nums">
            {season.moneyRank !== null ? `#${season.moneyRank} money` : '—'}
          </span>
        </div>
      </div>
    </section>
  );
}
