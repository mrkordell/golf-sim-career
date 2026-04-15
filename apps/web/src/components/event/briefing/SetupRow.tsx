import type { ReactNode } from 'react';

type SetupRowProps = {
  label: string;
  children: ReactNode;
};

/**
 * Definition-list row used inside GSProSetupTable. Kept as its own component
 * so the label/value typography lives in exactly one place.
 */
export function SetupRow({ label, children }: SetupRowProps) {
  return (
    <div className="grid grid-cols-[140px_1fr] items-baseline gap-3 py-1.5">
      <dt className="text-ink-secondary text-xs uppercase tracking-wider">{label}</dt>
      <dd className="text-ink-primary font-mono tabular-nums text-sm">{children}</dd>
    </div>
  );
}
