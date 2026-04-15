import type { ImportRecord } from '@golf-sim/shared';
import { Link } from '@tanstack/react-router';

import { Button } from '../primitives/Button';

type ImportsBannerProps = {
  imports: ImportRecord[];
};

export function ImportsBanner({ imports }: ImportsBannerProps) {
  const pending = imports.filter((i) => i.status !== 'parsed');
  if (pending.length === 0) return null;

  return (
    <div className="col-span-12 flex items-center justify-between gap-4 rounded-[14px] bg-surface-2 border-l-2 border-cut-line px-5 py-3">
      <p className="text-sm text-ink-primary">
        <span className="font-medium tabular">{pending.length}</span>{' '}
        <span className="text-ink-secondary">
          GSPro scorecard{pending.length === 1 ? '' : 's'} waiting for review
        </span>
      </p>
      <Link to="/imports">
        <Button variant="secondary">Review</Button>
      </Link>
    </div>
  );
}
