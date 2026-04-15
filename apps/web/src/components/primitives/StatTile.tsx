import type { ReactNode } from 'react';

type StatTileProps = {
  label: string;
  children: ReactNode;
  footer?: ReactNode;
};

/**
 * Generic 140px stat tile. For domain variants (card status, points,
 * earnings) use the specialized wrappers in components/domain/.
 */
export function StatTile({ label, children, footer }: StatTileProps) {
  return (
    <div className="card-surface p-5 h-[140px] flex flex-col justify-between">
      <span className="text-[11px] uppercase tracking-[0.14em] text-ink-tertiary font-medium">
        {label}
      </span>
      <div className="flex-1 flex items-center">{children}</div>
      {footer ? <div className="text-xs text-ink-secondary">{footer}</div> : null}
    </div>
  );
}
