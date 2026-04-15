import type { ImportRecord } from '@golf-sim/shared';
import { useState } from 'react';

import { Button } from '../../primitives/Button';

type ImportPathProps = {
  imports: ImportRecord[];
  roundNumber: number;
};

export function ImportPath({ imports, roundNumber }: ImportPathProps) {
  const [dragging, setDragging] = useState(false);
  const pending = imports.filter((i) => i.status !== 'parsed');

  return (
    <div className="flex flex-col gap-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          // Phase 5 will wire the drop handler up to the imports API.
          console.info('[ImportPath] Drop received — wire up in Phase 5', e.dataTransfer.files);
        }}
        className={`rounded-[14px] border-2 border-dashed px-5 py-10 text-center transition-colors ${
          dragging
            ? 'border-brand-500 bg-brand-500/5'
            : 'border-hairline bg-surface-2/50'
        }`}
      >
        <p className="text-ink-primary font-medium">Drop GSPro CSV or scorecard image.</p>
        <p className="text-ink-tertiary text-sm mt-1">
          We&apos;ll parse it and let you attach it to this round.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-[11px] uppercase tracking-wider text-ink-tertiary">Recent imports</p>
        {pending.length === 0 ? (
          <p className="text-sm text-ink-tertiary">No imports waiting for review.</p>
        ) : (
          pending.map((record) => (
            <div
              key={record.id}
              className="flex items-center justify-between gap-3 rounded-[10px] border border-hairline bg-surface-2 px-4 py-2"
            >
              <div className="min-w-0">
                <p className="text-sm text-ink-primary truncate">{record.fileName}</p>
                <p className="text-xs text-ink-tertiary capitalize">
                  {record.source.replaceAll('_', ' ')} · {record.status.replaceAll('_', ' ')}
                </p>
              </div>
              <Button
                variant="secondary"
                onClick={() => {
                  // Phase 5 will link imports to events + apply to rounds.
                  console.info('[ImportPath] Apply import placeholder', record.id);
                }}
              >
                Apply to R{roundNumber}
              </Button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
