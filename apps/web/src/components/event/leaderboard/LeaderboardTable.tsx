import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import type { EventDetail, LeaderboardEntry } from '@golf-sim/shared';
import { Fragment, useMemo, useState } from 'react';

import { ScoreValue } from '../../primitives/ScoreValue';
import { formatMoney } from '../../../lib/format';
import { CutLineDivider } from './CutLineDivider';
import { PlayerDrawer } from './PlayerDrawer';
import { TodayThruCell } from './TodayThruCell';

type LeaderboardTableProps = {
  event: EventDetail;
  entries: LeaderboardEntry[];
  showCutDivider: boolean;
};

// Earnings aren't in the leaderboard schema yet — kept as a column stub for
// when the backend exposes them. Hidden unless the event is complete.
function getEarnings(_entry: LeaderboardEntry): number | null {
  return null;
}

export function LeaderboardTable({ event, entries, showCutDivider }: LeaderboardTableProps) {
  const [selected, setSelected] = useState<LeaderboardEntry | null>(null);
  const showEarnings = event.event.status === 'completed';
  const isLive = event.event.status === 'in_progress';
  const humanSchedule = event.player.schedule;

  const columns = useMemo<ColumnDef<LeaderboardEntry>[]>(() => {
    const base: ColumnDef<LeaderboardEntry>[] = [
      {
        id: 'position',
        header: 'Pos',
        cell: ({ row }) => {
          const entry = row.original;
          const isLeader = entry.position === 1;
          const cut = entry.status === 'cut';
          return (
            <span
              className={`font-mono tabular ${
                isLeader ? 'text-gold-500 font-semibold' : 'text-ink-primary'
              } ${cut ? 'line-through text-ink-tertiary' : ''}`}
            >
              {entry.position}
            </span>
          );
        },
      },
      {
        id: 'competitorName',
        header: 'Player',
        cell: ({ row }) => {
          const entry = row.original;
          return (
            <span
              className={`${entry.isHuman ? 'font-semibold text-ink-primary' : 'text-ink-primary'} ${
                entry.status === 'cut' ? 'text-ink-tertiary' : ''
              }`}
            >
              {entry.competitorName}
            </span>
          );
        },
      },
      {
        id: 'totalScoreToPar',
        header: 'Total',
        cell: ({ row }) => (
          <ScoreValue value={row.original.totalScoreToPar} className="font-semibold" />
        ),
      },
      {
        id: 'todayThru',
        header: 'Today / Thru',
        cell: ({ row }) => (
          <TodayThruCell
            entry={row.original}
            schedule={row.original.isHuman ? humanSchedule[event.currentRound - 1] ?? null : null}
          />
        ),
      },
      ...[0, 1, 2, 3].map<ColumnDef<LeaderboardEntry>>((index) => ({
        id: `r${index + 1}`,
        header: `R${index + 1}`,
        cell: ({ row }) => <ScoreValue value={row.original.rounds[index] ?? null} />,
      })),
    ];

    if (showEarnings) {
      base.push({
        id: 'earnings',
        header: 'Earnings',
        cell: ({ row }) => {
          const value = getEarnings(row.original);
          return (
            <span className="font-mono tabular text-ink-secondary">
              {value === null ? '—' : formatMoney(value)}
            </span>
          );
        },
      });
    }

    return base;
  }, [showEarnings, humanSchedule, event.currentRound]);

  const table = useReactTable({
    data: entries,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const firstCutIndex = entries.findIndex((e) => e.status === 'cut');
  const hasMadeCut = entries.some((e) => e.status !== 'cut');
  const shouldShowDivider =
    showCutDivider &&
    event.cutlineScoreToPar !== null &&
    firstCutIndex > 0 &&
    hasMadeCut;

  const columnWidths: Record<string, string> = {
    position: '48px',
    competitorName: 'auto',
    totalScoreToPar: '72px',
    todayThru: '120px',
    r1: '60px',
    r2: '60px',
    r3: '60px',
    r4: '60px',
    earnings: '120px',
  };

  const liveCellTint = isLive
    ? 'bg-brand-500/10 motion-reduce:bg-brand-500/10 animate-pulse motion-reduce:animate-none'
    : '';

  return (
    <>
      <div className="overflow-x-auto rounded-[14px] border border-hairline">
        <table className="w-full border-collapse">
          <thead className="sticky top-0 z-10 bg-surface-3">
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => (
                  <th
                    key={header.id}
                    aria-sort="none"
                    style={{ width: columnWidths[header.column.id] ?? 'auto' }}
                    className="text-left text-[11px] uppercase tracking-[0.14em] text-ink-tertiary font-medium px-4 py-2"
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row, index) => {
              const entry = row.original;
              const isLeader = entry.position === 1;
              const isHuman = entry.isHuman;
              const cut = entry.status === 'cut';
              const borderClass = isHuman
                ? 'border-l-2 border-brand-500'
                : isLeader
                  ? 'border-l-4 border-gold-500'
                  : 'border-l-0';
              const bgClass = isHuman ? 'bg-surface-2' : '';
              const showDividerBefore = shouldShowDivider && index === firstCutIndex;
              const rowIsLive = isLive && entry.thruHole > 0 && entry.thruHole < 18;
              return (
                <Fragment key={row.id}>
                  {showDividerBefore ? (
                    <CutLineDivider
                      cutlineScoreToPar={event.cutlineScoreToPar as number}
                      colSpan={columns.length}
                    />
                  ) : null}
                  <tr
                    tabIndex={0}
                    onClick={() => setSelected(entry)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        setSelected(entry);
                      }
                    }}
                    className={`h-11 border-t border-hairline cursor-pointer hover:bg-surface-2/70 focus-ring ${bgClass} ${borderClass} ${cut ? 'text-ink-tertiary' : ''}`}
                  >
                    {row.getVisibleCells().map((cell) => {
                      const isTodayCell = cell.column.id === 'todayThru';
                      return (
                        <td
                          key={cell.id}
                          className={`px-4 py-2 text-sm align-middle ${
                            isTodayCell && rowIsLive ? liveCellTint : ''
                          }`}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      );
                    })}
                  </tr>
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      <PlayerDrawer entry={selected} onClose={() => setSelected(null)} />
    </>
  );
}
