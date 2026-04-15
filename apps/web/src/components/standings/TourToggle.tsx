type TourToggleProps = {
  currentTourName: string;
};

/**
 * Segmented control placeholder for switching between tours. Non-functional
 * for now — tour switching needs a backend endpoint that returns standings
 * for a specified tour. The current tour is pre-selected.
 */
export function TourToggle({ currentTourName }: TourToggleProps) {
  // TODO: wire to an endpoint like GET /standings?tourId=... once available.
  const isPga = /pga/i.test(currentTourName);
  const options = [
    { label: 'PGA-style', active: isPga },
    { label: 'Korn Ferry', active: !isPga },
  ];

  return (
    <div
      role="group"
      aria-label="Tour selection (coming soon)"
      className="inline-flex rounded-full border border-hairline bg-surface-2 p-0.5 text-xs"
    >
      {options.map((opt) => (
        <button
          key={opt.label}
          type="button"
          disabled
          aria-pressed={opt.active}
          className={`px-3 py-1.5 rounded-full tabular transition-colors ${
            opt.active
              ? 'bg-surface-3 text-ink-primary'
              : 'text-ink-tertiary'
          } cursor-not-allowed`}
          title="Tour switching coming soon"
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
