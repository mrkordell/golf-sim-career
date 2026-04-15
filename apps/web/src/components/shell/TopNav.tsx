import { useNavigate } from '@tanstack/react-router';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { MoreHorizontal, X } from 'lucide-react';

import { useDashboardData } from '../../hooks/useDashboardData';
import type { PlayerState } from '../../lib/playerState';
import { NavLink } from './NavLink';

function initialsFrom(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '··';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

type TopNavProps = {
  state: PlayerState;
};

/**
 * During an active round we collapse the nav to a focused 44px bar so the
 * card-entry flow is the only thing on screen. The full nav returns the
 * moment the round finishes.
 */
function TopNavCollapsed({ eventName, roundNumber, eventId }: {
  eventName: string;
  roundNumber: number;
  eventId: string;
}) {
  const navigate = useNavigate();
  return (
    <nav className="sticky top-0 z-30 h-11 bg-surface-1/95 backdrop-blur border-b border-hairline">
      <div className="max-w-[1360px] mx-auto h-full px-6 flex items-center gap-4">
        <span className="text-brand-500 text-xs font-semibold uppercase tracking-[0.18em]">
          TC
        </span>
        <span className="flex-1 text-center text-sm text-ink-secondary truncate">
          <span className="text-ink-primary">{eventName}</span>
          <span className="text-ink-tertiary"> · </span>
          <span className="tabular">R{roundNumber}</span>
        </span>
        <button
          type="button"
          aria-label="Exit round"
          onClick={() => void navigate({ to: '/events/$eventId/leaderboard', params: { eventId } })}
          className="focus-ring p-1.5 rounded-md text-ink-tertiary hover:text-ink-primary transition-colors"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    </nav>
  );
}

/**
 * Overflow menu for secondary destinations (Schedule / Imports / Settings).
 * Replaces the old Settings gear icon — one trigger, full keyboard support
 * via Radix DropdownMenu (arrow keys, Escape, focus trap).
 */
function OverflowMenu() {
  const navigate = useNavigate();
  const itemClass =
    'flex items-center w-full px-3 py-2 text-sm text-ink-secondary rounded-md cursor-pointer outline-none data-[highlighted]:bg-surface-2 data-[highlighted]:text-ink-primary focus-ring';

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label="More"
          className="focus-ring p-2 rounded-md text-ink-tertiary hover:text-ink-primary transition-colors"
        >
          <MoreHorizontal className="size-4" aria-hidden />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 min-w-[180px] p-1 rounded-[10px] border border-hairline bg-surface-1/95 backdrop-blur shadow-xl"
        >
          <DropdownMenu.Item
            className={itemClass}
            onSelect={() => void navigate({ to: '/schedule' })}
          >
            Schedule
          </DropdownMenu.Item>
          <DropdownMenu.Item
            className={itemClass}
            onSelect={() => void navigate({ to: '/imports' })}
          >
            Imports
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="my-1 h-px bg-hairline" />
          <DropdownMenu.Item
            className={itemClass}
            onSelect={() => void navigate({ to: '/settings' })}
          >
            Settings
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export function TopNav({ state }: TopNavProps) {
  const { bootstrap, currentEvent } = useDashboardData();
  const player = bootstrap?.player ?? null;
  const eventId = currentEvent?.event.id ?? null;

  if (state.kind === 'round-active') {
    return (
      <TopNavCollapsed
        eventName={state.event.event.name}
        roundNumber={state.roundNumber}
        eventId={state.event.event.id}
      />
    );
  }

  return (
    <nav className="sticky top-0 z-30 h-14 bg-surface-1/95 backdrop-blur border-b border-hairline">
      <div className="max-w-[1360px] mx-auto h-full px-6 flex items-center gap-8">
        <span className="text-brand-500 text-sm font-semibold uppercase tracking-[0.18em]">
          Tour Career
        </span>
        <div className="flex items-center gap-1">
          <NavLink to="/">Home</NavLink>
          {eventId ? (
            <NavLink
              to="/events/$eventId/leaderboard"
              params={{ eventId }}
            >
              Event
            </NavLink>
          ) : null}
          <NavLink to="/standings">Standings</NavLink>
          <NavLink to="/player">Player</NavLink>
        </div>
        <div className="ml-auto flex items-center gap-3">
          {player ? (
            <span
              aria-label={`Signed in as ${player.name}`}
              title={player.name}
              className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-surface-2 border border-hairline text-xs font-semibold text-ink-primary"
            >
              {initialsFrom(player.name)}
            </span>
          ) : null}
          <span className="chip-base tabular">Season 2026</span>
          <OverflowMenu />
        </div>
      </div>
    </nav>
  );
}
