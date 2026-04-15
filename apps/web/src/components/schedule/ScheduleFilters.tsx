import { TourToggle } from '../standings/TourToggle';

export type ScheduleFilter = 'all' | 'qualified' | 'completed' | 'upcoming';

type ScheduleFiltersProps = {
  value: ScheduleFilter;
  onChange: (next: ScheduleFilter) => void;
  currentTourName: string;
};

const options: Array<{ id: ScheduleFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'qualified', label: 'Qualified' },
  { id: 'completed', label: 'Completed' },
  { id: 'upcoming', label: 'Upcoming' },
];

export function ScheduleFilters({ value, onChange, currentTourName }: ScheduleFiltersProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div
        role="group"
        aria-label="Schedule filter"
        className="inline-flex rounded-full border border-hairline bg-surface-2 p-0.5 text-xs"
      >
        {options.map((opt) => {
          const active = opt.id === value;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(opt.id)}
              className={`focus-ring px-3 py-1.5 rounded-full tabular transition-colors ${
                active ? 'bg-surface-3 text-ink-primary' : 'text-ink-tertiary hover:text-ink-secondary'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
      {/* Tour toggle is a placeholder — matches the StandingsTabs pattern.
          Enable once backend accepts a tourId filter on bootstrap.schedule. */}
      <TourToggle currentTourName={currentTourName} />
    </div>
  );
}
