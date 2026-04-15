import type { ReactNode } from 'react';

type RecapStatTileProps = {
  label: string;
  value: ReactNode;
  footer?: ReactNode;
};

export function RecapStatTile({ label, value, footer }: RecapStatTileProps) {
  return (
    <div className="card-surface p-5">
      <p className="text-[11px] uppercase tracking-wider text-ink-tertiary">{label}</p>
      <p className="text-2xl font-semibold text-ink-primary tabular mt-2">{value}</p>
      {footer ? <p className="text-xs text-ink-tertiary mt-1">{footer}</p> : null}
    </div>
  );
}
