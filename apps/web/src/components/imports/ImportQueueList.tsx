import type { ImportRecord } from '@golf-sim/shared';

import { ImportQueueItem } from './ImportQueueItem';

type ImportQueueListProps = {
  imports: ImportRecord[];
};

export function ImportQueueList({ imports }: ImportQueueListProps) {
  if (imports.length === 0) {
    return (
      <div className="card-surface p-8 text-center">
        <p className="text-ink-secondary">No imports queued yet.</p>
      </div>
    );
  }

  const sorted = [...imports].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return (
    <div className="grid gap-3">
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-semibold text-ink-primary">Queue</h2>
        <p className="text-xs text-ink-tertiary tabular">
          {imports.length} total · {imports.filter((i) => i.status !== 'parsed').length} pending
        </p>
      </div>
      {sorted.map((record) => (
        <ImportQueueItem key={record.id} record={record} />
      ))}
    </div>
  );
}
