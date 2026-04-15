import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { createPlayerInputSchema } from '@golf-sim/shared';

import { useOnboarding, toCreateInput } from '../hooks/useOnboarding';
import { useCreatePlayer } from '../hooks/useCreatePlayer';
import { usePlayer } from '../hooks/usePlayer';
import { OnboardingShell } from '../components/onboarding/OnboardingShell';
import { WelcomeStep } from '../components/onboarding/WelcomeStep';
import { IdentityStep } from '../components/onboarding/IdentityStep';
import { HandicapStep } from '../components/onboarding/HandicapStep';
import { SimSetupStep } from '../components/onboarding/SimSetupStep';
import { DifficultyStep } from '../components/onboarding/DifficultyStep';
import { OnboardingSuccess } from '../components/onboarding/OnboardingSuccess';

export function OnboardingPage() {
  const navigate = useNavigate();
  const { data: existingPlayer, isLoading: playerLoading } = usePlayer();
  const { step, payload, setPayload, next, back, reset, totalSteps } = useOnboarding();
  const createMutation = useCreatePlayer();
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [succeeded, setSucceeded] = useState(false);

  // If the user is already onboarded, bounce them to the dashboard.
  useEffect(() => {
    if (!playerLoading && existingPlayer && !succeeded) {
      navigate({ to: '/' });
    }
  }, [existingPlayer, playerLoading, navigate, succeeded]);

  async function handleSubmit() {
    setSubmissionError(null);
    const parsed = createPlayerInputSchema.safeParse(toCreateInput(payload));
    if (!parsed.success) {
      setSubmissionError(parsed.error.issues[0]?.message ?? 'Invalid input.');
      return;
    }
    try {
      await createMutation.mutateAsync(parsed.data);
      reset();
      setSucceeded(true);
    } catch (err) {
      setSubmissionError(
        err instanceof Error ? err.message : 'Could not create your player. Try again.',
      );
    }
  }

  if (succeeded) {
    return (
      <OnboardingShell step={totalSteps} totalSteps={totalSteps}>
        <OnboardingSuccess tourName="Korn Ferry Tour" />
      </OnboardingShell>
    );
  }

  return (
    <OnboardingShell step={step} totalSteps={totalSteps}>
      {step === 1 ? <WelcomeStep onContinue={next} /> : null}
      {step === 2 ? (
        <IdentityStep
          name={payload.name}
          nationality={payload.nationality}
          onChange={setPayload}
          onBack={back}
          onContinue={next}
        />
      ) : null}
      {step === 3 ? (
        <HandicapStep
          value={payload.handicapIndex}
          onChange={(n) => setPayload({ handicapIndex: n })}
          onBack={back}
          onContinue={next}
        />
      ) : null}
      {step === 4 ? (
        <SimSetupStep
          teeBox={payload.preferredTeeBox}
          homeCoursePar={payload.homeCoursePar}
          onChange={setPayload}
          onBack={back}
          onContinue={next}
        />
      ) : null}
      {step === 5 ? (
        <DifficultyStep
          value={payload.difficultyPreference}
          onChange={(v) => setPayload({ difficultyPreference: v })}
          onBack={back}
          onSubmit={handleSubmit}
          submitting={createMutation.isPending}
          error={submissionError}
        />
      ) : null}
    </OnboardingShell>
  );
}
