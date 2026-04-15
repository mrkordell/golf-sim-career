import type { ReactNode } from 'react';

export type StandingsView = 'points' | 'money' | 'card';

type SegmentProps = {
  value: StandingsView;
  current: StandingsView;
  onSelect: (v: StandingsView) => void;
  children: ReactNode;
};

function Segment({ value, current, onSelect, children }: SegmentProps) {
  const active = value === current;
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={() => onSelect(value)}
      className={[
        'relative px-4 py-3 text-sm focus-ring transition-colors',
        active ? 'text-ink-primary' : 'text-ink-secondary hover:text-ink-primary',
      ].join(' ')}
    >
      {children}
      {active ? (
        <span
          aria-hidden
          className="absolute left-3 right-3 bottom-0 h-[2px] bg-brand-500"
        />
      ) : null}
    </button>
  );
}

type StandingsTabsProps = {
  value: StandingsView;
  onChange: (v: StandingsView) => void;
};

/**
 * Segmented control for Standings views. No navigation — the URL stays at
 * `/standings`. Local parent state decides which panel renders.
 */
export function StandingsTabs({ value, onChange }: StandingsTabsProps) {
  return (
    <nav role="tablist" aria-label="Standings views" className="border-b border-hairline">
      <div className="flex items-center gap-1">
        <Segment value="points" current={value} onSelect={onChange}>
          Points
        </Segment>
        <Segment value="money" current={value} onSelect={onChange}>
          Money
        </Segment>
        <Segment value="card" current={value} onSelect={onChange}>
          Card Status
        </Segment>
      </div>
    </nav>
  );
}
