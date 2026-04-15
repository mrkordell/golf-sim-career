import { Button } from '../primitives/Button';

type StepNavProps = {
  onBack?: () => void;
  onContinue: () => void;
  continueLabel?: string;
  continueDisabled?: boolean;
  error?: string | null;
};

/**
 * Shared back/continue button row for onboarding steps.
 * Intentionally not using a boolean `canBack` — callers omit `onBack` on step 1.
 */
export function StepNav({
  onBack,
  onContinue,
  continueLabel = 'Continue',
  continueDisabled,
  error,
}: StepNavProps) {
  return (
    <div className="mt-8">
      {error ? (
        <p className="text-sm text-signal-danger mb-3" role="alert">
          {error}
        </p>
      ) : null}
      <div className="flex items-center justify-between gap-3">
        {onBack ? (
          <Button variant="ghost" onClick={onBack}>
            Back
          </Button>
        ) : (
          <span />
        )}
        <Button onClick={onContinue} disabled={continueDisabled}>
          {continueLabel}
        </Button>
      </div>
    </div>
  );
}
