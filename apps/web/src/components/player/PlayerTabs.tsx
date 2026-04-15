import type { ReactNode } from 'react';

export type PlayerView = 'overview' | 'stats' | 'history';

type SegmentProps = {
  value: PlayerView;
  current: PlayerView;
  onSelect: (v: PlayerView) => void;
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

type PlayerTabsProps = {
  value: PlayerView;
  onChange: (v: PlayerView) => void;
};

export function PlayerTabs({ value, onChange }: PlayerTabsProps) {
  return (
    <nav
      role="tablist"
      aria-label="Player sections"
      className="border-b border-hairline bg-surface-1"
    >
      <div className="max-w-[1360px] mx-auto px-6 flex items-center gap-1">
        <Segment value="overview" current={value} onSelect={onChange}>
          Overview
        </Segment>
        <Segment value="stats" current={value} onSelect={onChange}>
          Stats
        </Segment>
        <Segment value="history" current={value} onSelect={onChange}>
          History
        </Segment>
      </div>
    </nav>
  );
}
