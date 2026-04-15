import type { ComponentType, ReactNode, SVGProps } from 'react';

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

type DifficultyCardProps = {
  title: string;
  description: string;
  icon: IconComponent;
  selected: boolean;
  onSelect: () => void;
  children?: ReactNode;
};

/**
 * Neutral base tile. Specialized wrappers (GrinderCard/ContenderCard/LegendCard)
 * supply their own copy + icon so callers don't use a `tier` flag.
 */
export function DifficultyCard({
  title,
  description,
  icon: Icon,
  selected,
  onSelect,
}: DifficultyCardProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`focus-ring text-left card-surface p-5 transition-colors flex flex-col gap-3 ${
        selected
          ? 'border-brand-500 bg-surface-2 shadow-[0_10px_30px_-12px_rgba(47,179,122,0.45)]'
          : 'hover:border-hairline-strong hover:bg-surface-2/60'
      }`}
    >
      <Icon
        className={`size-5 ${selected ? 'text-brand-400' : 'text-ink-tertiary'}`}
        aria-hidden="true"
      />
      <div>
        <h3 className="text-sm font-semibold text-ink-primary">{title}</h3>
        <p className="mt-1.5 text-xs text-ink-secondary leading-relaxed">{description}</p>
      </div>
    </button>
  );
}
