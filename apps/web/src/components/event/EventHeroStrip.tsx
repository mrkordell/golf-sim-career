import type { EventDetail } from '@golf-sim/shared';
import { Link } from '@tanstack/react-router';

import { Button } from '../primitives/Button';
import { Chip } from '../primitives/Chip';
import { CutChip } from '../primitives/CutChip';
import { CompletedPill } from '../primitives/CompletedPill';
import { LivePill } from '../primitives/LivePill';
import { ScheduledPill } from '../primitives/ScheduledPill';
import { formatPosition, formatToPar } from '../../lib/format';

type EventHeroStripProps = {
  event: EventDetail;
};

function statusPill(status: EventDetail['event']['status']) {
  if (status === 'scheduled') return <ScheduledPill />;
  if (status === 'in_progress') return <LivePill />;
  return <CompletedPill />;
}

export function EventHeroStrip({ event }: EventHeroStripProps) {
  const { event: e, course, player, leaderboard, cutlineScoreToPar } = event;
  const human = leaderboard.find((l) => l.isHuman);
  const tourLabel = e.isMajor ? 'Major' : e.eventType.replace(/_/g, ' ');

  const canEnter =
    player.nextRoundNumber <= 4 && player.status === 'active' && player.qualified;

  return (
    <div className="sticky top-14 z-20 bg-surface-1 border-b border-hairline">
      <div className="max-w-[1360px] mx-auto px-6 py-3 flex flex-col gap-1.5 min-h-[96px] justify-center">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <Chip className="uppercase tracking-wider">{tourLabel}</Chip>
          <h1 className="text-2xl font-semibold text-ink-primary leading-tight">{e.name}</h1>
          <span className="text-ink-tertiary">·</span>
          <span className="text-ink-secondary">{course.name}</span>
          <span className="text-ink-tertiary">·</span>
          <span className="text-ink-secondary tabular">Par {course.par}</span>
          <span className="text-ink-tertiary">·</span>
          <span className="text-ink-secondary tabular">Purse ${e.purse.toLocaleString()}</span>
          <Link
            to="/events/$eventId/preview"
            params={{ eventId: e.id }}
            hash="briefing"
            className="focus-ring rounded-full"
            aria-label={`Conditions: ${e.conditionsLabel}. Open briefing.`}
          >
            <Chip>
              <span className="text-ink-secondary">{e.conditionsLabel}</span>
              {e.conditionsModifier !== 0 ? (
                <span
                  className={`ml-1 tabular-nums ${
                    e.conditionsModifier > 0 ? 'text-amber-400' : 'text-brand-400'
                  }`}
                >
                  · {e.conditionsModifier > 0 ? '+' : ''}
                  {e.conditionsModifier.toFixed(1)}
                </span>
              ) : null}
            </Chip>
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="text-ink-secondary tabular">
            You · {formatPosition(human?.position ?? null)} · {formatToPar(player.totalScoreToPar)}
          </span>
          <CutChip
            cutlineScoreToPar={cutlineScoreToPar}
            playerScoreToPar={player.totalScoreToPar}
            playerStatus={player.status}
            roundsCompleted={player.roundsCompleted}
          />
          {statusPill(e.status)}
          {e.status === 'in_progress' && (human?.thruHole ?? 0) > 0 ? (
            <span
              className="pill-base bg-brand-600/20 text-brand-400 border border-brand-500/40"
              aria-label="round in progress"
            >
              <span
                className="size-1.5 rounded-full bg-brand-400 animate-pulse motion-reduce:animate-none"
                aria-hidden
              />
              LIVE · R{event.currentRound} · Thru {human?.thruHole ?? 0}
            </span>
          ) : null}

          <div className="ml-auto">
            <Link
              to="/events/$eventId/card"
              params={{ eventId: e.id }}
              disabled={!canEnter}
              aria-disabled={!canEnter}
            >
              <Button disabled={!canEnter}>
                Enter R{Math.min(player.nextRoundNumber, 4)}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
