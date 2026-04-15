import type { DifficultyPreference } from '@golf-sim/shared';

import { Button } from '../primitives/Button';
import { ContenderCard } from './ContenderCard';
import { GrinderCard } from './GrinderCard';
import { LegendCard } from './LegendCard';

type DifficultyStepProps = {
  value: DifficultyPreference;
  onChange: (v: DifficultyPreference) => void;
  onBack: () => void;
  onSubmit: () => void;
  submitting: boolean;
  error: string | null;
};

export function DifficultyStep({
  value,
  onChange,
  onBack,
  onSubmit,
  submitting,
  error,
}: DifficultyStepProps) {
  return (
    <div>
      <h2 className="text-2xl font-semibold tracking-tight text-ink-primary">
        How hard do you want it?
      </h2>
      <p className="mt-2 text-sm text-ink-secondary">
        You can switch later from settings.
      </p>

      <div
        role="radiogroup"
        aria-label="Difficulty preference"
        className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3"
      >
        <GrinderCard selected={value === 'grinder'} onSelect={() => onChange('grinder')} />
        <ContenderCard
          selected={value === 'contender'}
          onSelect={() => onChange('contender')}
        />
        <LegendCard selected={value === 'legend'} onSelect={() => onChange('legend')} />
      </div>

      <div className="mt-8">
        {error ? (
          <p className="text-sm text-signal-danger mb-3" role="alert">
            {error}
          </p>
        ) : null}
        <div className="flex items-center justify-between gap-3">
          <Button variant="ghost" onClick={onBack} disabled={submitting}>
            Back
          </Button>
          <Button onClick={onSubmit} disabled={submitting}>
            {submitting ? 'Starting…' : 'Start career'}
          </Button>
        </div>
      </div>
    </div>
  );
}
