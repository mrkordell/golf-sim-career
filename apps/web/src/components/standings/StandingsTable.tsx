import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import type { StandingsEntry } from '@golf-sim/shared';
import { useMemo } from 'react';

import { formatMoney } from '../../lib/format';

type SortMode = 'points' | 'money';

type StandingsTableProps = {
  entries: StandingsEntry[];
  /**
   * One sort prop is intentional: same table shape, two orderings (points
   * vs earnings). Splitting into two components would just duplicate the
   * column definitions for no gain.
   */
  sort: SortMode;
};

// NOTE: A per-season round-by-round TREND sparkline would be a natural
// addition here, but the current StandingsEntry schema has no per-competitor
// history (just aggregates). Skipping the TREND column until the backend
// exposes a per-season scoring trail. See Phase 4 design notes.

export function StandingsTable({ entries, sort }: StandingsTableProps) {
  const sorted = useMemo(() => {
    if (sort === 'money') {
      return [...entries].sort(
        (a, b) =>
          b.earnings - a.earnings ||
          b.points - a.points ||
          a.competitorName.localeCompare(b.competitorName),
      );
    }
    return [...entries].sort((a, b) => a.position - b.position);
  }, [entries, sort]);

  const columns = useMemo<ColumnDef<StandingsEntry>[]>(
    () => [
      {
        id: 'position',
        header: 'Pos',
        cell: ({ row, table }) => {
          const entry = row.original;
          // Money view uses derived rank (index+1), not the standings position.
          const derivedRank = table.getRowModel().rows.indexOf(row) + 1;
          const shown = sort === 'money' ? derivedRank : entry.position;
          const isLeader = shown === 1;
          return (
            <span
              role="rowheader"
              className={`font-mono tabular ${
                isLeader ? 'text-gold-500 font-semibold' : 'text-ink-primary'
              }`}
            >
              {shown}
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
              className={
                entry.isHuman
                  ? 'font-semibold text-ink-primary'
                  : 'text-ink-primary'
              }
            >
              {entry.competitorName}
            </span>
          );
        },
      },
      {
        id: 'eventsPlayed',
        header: 'Events',
        cell: ({ row }) => (
          <span className="font-mono tabular text-ink-secondary">
            {row.original.eventsPlayed}
          </span>
        ),
      },
      {
        id: 'cutsMade',
        header: 'Cuts',
        cell: ({ row }) => (
          <span className="font-mono tabular text-ink-secondary">
            {row.original.cutsMade}
          </span>
        ),
      },
      {
        id: 'wins',
        header: 'Wins',
        cell: ({ row }) => (
          <span className="font-mono tabular text-ink-secondary">
            {row.original.wins}
          </span>
        ),
      },
      {
        id: 'top10s',
        header: 'T10',
        cell: ({ row }) => (
          <span className="font-mono tabular text-ink-secondary">
            {row.original.top10s}
          </span>
        ),
      },
      {
        id: 'points',
        header: 'Points',
        cell: ({ row }) => (
          <span className="font-mono tabular text-ink-primary">
            {row.original.points.toLocaleString()}
          </span>
        ),
      },
      {
        id: 'earnings',
        header: 'Earnings',
        cell: ({ row }) => (
          <span className="font-mono tabular text-ink-primary">
            {formatMoney(row.original.earnings)}
          </span>
        ),
      },
    ],
    [sort],
  );

  const table = useReactTable({
    data: sorted,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const columnWidths: Record<string, string> = {
    position: '56px',
    competitorName: 'auto',
    eventsPlayed: '80px',
    cutsMade: '72px',
    wins: '72px',
    top10s: '72px',
    points: '96px',
    earnings: '128px',
  };

  if (sorted.length === 0) {
    return (
      <div className="card-surface p-6 text-ink-tertiary">
        Standings will populate after the first completed event.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-[14px] border border-hairline">
      <table className="w-full border-collapse">
        <thead className="sticky top-0 z-10 bg-surface-3">
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map((header) => (
                <th
                  key={header.id}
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
          {table.getRowModel().rows.map((row) => {
            const entry = row.original;
            const isHuman = entry.isHuman;
            const borderClass = isHuman ? 'border-l-2 border-brand-500' : 'border-l-0';
            const bgClass = isHuman ? 'bg-surface-2' : '';
            return (
              <tr
                key={row.id}
                // Row click intentionally inert — AI competitor drawer is
                // a future enhancement (Phase 5+).
                className={`h-11 border-t border-hairline hover:bg-surface-2/60 ${bgClass} ${borderClass}`}
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-2 text-sm align-middle">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
