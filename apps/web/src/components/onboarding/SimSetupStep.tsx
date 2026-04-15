import { useState } from 'react';
import type { TeeBoxPreference } from '@golf-sim/shared';

import { StepNav } from './StepNav';
import { TeeBoxSegmented } from './TeeBoxSegmented';

type SimSetupStepProps = {
  teeBox: TeeBoxPreference;
  homeCoursePar: number | null;
  onChange: (patch: { preferredTeeBox?: TeeBoxPreference; homeCoursePar?: number | null }) => void;
  onBack: () => void;
  onContinue: () => void;
};

export function SimSetupStep({
  teeBox,
  homeCoursePar,
  onChange,
  onBack,
  onContinue,
}: SimSetupStepProps) {
  const [error, setError] = useState<string | null>(null);
  const noHomeCourse = homeCoursePar === null;

  function handleContinue() {
    if (homeCoursePar !== null && (homeCoursePar < 60 || homeCoursePar > 80)) {
      setError('Home course par must be between 60 and 80.');
      return;
    }
    setError(null);
    onContinue();
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold tracking-tight text-ink-primary">
        Your sim setup
      </h2>
      <p className="mt-2 text-sm text-ink-secondary">
        These help tune the calibration. You can change them later.
      </p>

      <div className="mt-6 grid gap-6">
        <div>
          <span className="block text-xs uppercase tracking-[0.14em] text-ink-tertiary mb-2">
            Preferred tee box
          </span>
          <TeeBoxSegmented
            value={teeBox}
            onChange={(v) => onChange({ preferredTeeBox: v })}
          />
        </div>

        <div>
          <span className="block text-xs uppercase tracking-[0.14em] text-ink-tertiary mb-2">
            Home course par (optional)
          </span>
          <div className="flex items-center gap-4">
            <input
              type="number"
              min={60}
              max={80}
              disabled={noHomeCourse}
              value={homeCoursePar ?? ''}
              onChange={(e) => {
                const v = e.target.value === '' ? null : Number(e.target.value);
                onChange({ homeCoursePar: v });
              }}
              className="focus-ring tabular rounded-[10px] border border-hairline bg-surface-2 px-3 py-2.5 text-sm text-ink-primary w-24 disabled:opacity-50"
              placeholder="72"
            />
            <label className="inline-flex items-center gap-2 text-sm text-ink-secondary cursor-pointer">
              <input
                type="checkbox"
                checked={noHomeCourse}
                onChange={(e) =>
                  onChange({ homeCoursePar: e.target.checked ? null : 72 })
                }
                className="focus-ring h-4 w-4 accent-brand-500"
              />
              I don't have one
            </label>
          </div>
        </div>
      </div>

      <StepNav onBack={onBack} onContinue={handleContinue} error={error} />
    </div>
  );
}
