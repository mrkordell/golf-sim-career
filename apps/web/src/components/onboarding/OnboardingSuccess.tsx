import { useNavigate } from '@tanstack/react-router';

import { Button } from '../primitives/Button';

type OnboardingSuccessProps = {
  tourName: string;
};

export function OnboardingSuccess({ tourName }: OnboardingSuccessProps) {
  const navigate = useNavigate();
  return (
    <div>
      <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-ink-primary">
        Welcome to the {tourName}
      </h1>
      <p className="mt-4 text-base text-ink-secondary leading-relaxed">
        Your first event tees off soon. Good luck out there.
      </p>
      <div className="mt-8 flex justify-end">
        <Button onClick={() => navigate({ to: '/' })}>Go to dashboard</Button>
      </div>
    </div>
  );
}
