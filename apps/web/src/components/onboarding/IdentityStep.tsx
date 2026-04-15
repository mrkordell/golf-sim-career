import { useState } from 'react';

import { StepNav } from './StepNav';

type IdentityStepProps = {
  name: string;
  nationality: string;
  onChange: (patch: { name?: string; nationality?: string }) => void;
  onBack: () => void;
  onContinue: () => void;
};

export function IdentityStep({
  name,
  nationality,
  onChange,
  onBack,
  onContinue,
}: IdentityStepProps) {
  const [error, setError] = useState<string | null>(null);

  function validate(): boolean {
    const trimmed = name.trim();
    if (trimmed.length < 1) {
      setError('Name is required.');
      return false;
    }
    if (trimmed.length > 60) {
      setError('Name must be 60 characters or fewer.');
      return false;
    }
    const nat = nationality.trim();
    if (nat.length !== 0 && nat.length !== 3) {
      setError('Nationality must be a 3-letter code (e.g. USA) or left blank.');
      return false;
    }
    setError(null);
    return true;
  }

  function handleContinue() {
    if (validate()) onContinue();
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold tracking-tight text-ink-primary">
        Who are you?
      </h2>
      <p className="mt-2 text-sm text-ink-secondary">Quick intro so we can label leaderboards.</p>

      <div className="mt-6 grid gap-5">
        <label className="grid gap-1.5">
          <span className="text-xs uppercase tracking-[0.14em] text-ink-tertiary">
            Your name
          </span>
          <input
            type="text"
            value={name}
            maxLength={60}
            required
            autoFocus
            onChange={(e) => onChange({ name: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleContinue();
              }
            }}
            className="focus-ring rounded-[10px] border border-hairline bg-surface-2 px-3 py-2.5 text-sm text-ink-primary"
            placeholder="Alex Morgan"
          />
        </label>

        <label className="grid gap-1.5">
          <span className="text-xs uppercase tracking-[0.14em] text-ink-tertiary">
            Nationality (optional)
          </span>
          <input
            type="text"
            value={nationality}
            maxLength={3}
            onChange={(e) => onChange({ nationality: e.target.value.toUpperCase() })}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleContinue();
              }
            }}
            className="focus-ring tabular rounded-[10px] border border-hairline bg-surface-2 px-3 py-2.5 text-sm text-ink-primary w-28 uppercase tracking-[0.14em]"
            placeholder="USA"
          />
        </label>
      </div>

      <StepNav onBack={onBack} onContinue={handleContinue} error={error} />
    </div>
  );
}
