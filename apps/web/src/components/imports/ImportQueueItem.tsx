import type { ImportRecord } from '@golf-sim/shared';

import { useProcessImport } from '../../hooks/useImportMutations';
import { Button } from '../primitives/Button';
import { Chip } from '../primitives/Chip';
import { ImportStatusChip } from './ImportStatusChip';

type ImportQueueItemProps = {
  record: ImportRecord;
};

function formatBytes(bytes: number | null): string | null {
  if (bytes === null) return null;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function humanizeSource(source: ImportRecord['source']): string {
  return source.replaceAll('_', ' ');
}

export function ImportQueueItem({ record }: ImportQueueItemProps) {
  const processImport = useProcessImport();
  const isProcessing = processImport.isPending && processImport.variables === record.id;
  const isParsed = record.status === 'parsed';
  const size = formatBytes(record.fileSize);

  return (
    <article className="card-surface p-4">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-ink-primary break-all">{record.fileName}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Chip>{humanizeSource(record.source)}</Chip>
            <ImportStatusChip status={record.status} />
          </div>
        </div>
        <Button
          variant="secondary"
          onClick={() => processImport.mutate(record.id)}
          disabled={isParsed || isProcessing}
        >
          {isProcessing ? 'Processing…' : isParsed ? 'Parsed' : 'Process'}
        </Button>
      </header>

      {record.parsedSummary ? (
        <p className="mt-3 text-sm text-ink-secondary">{record.parsedSummary}</p>
      ) : null}
      {record.notes ? (
        <p className="mt-2 text-xs text-ink-tertiary">{record.notes}</p>
      ) : null}

      <footer className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-tertiary tabular">
        <span>Queued {new Date(record.createdAt).toLocaleString()}</span>
        {size ? <span>{size}</span> : null}
        {record.parsedAt ? (
          <span>Parsed {new Date(record.parsedAt).toLocaleString()}</span>
        ) : null}
      </footer>
    </article>
  );
}
