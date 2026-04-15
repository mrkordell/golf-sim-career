import { Button } from '../primitives/Button';

type WelcomeStepProps = {
  onContinue: () => void;
};

export function WelcomeStep({ onContinue }: WelcomeStepProps) {
  return (
    <div>
      <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-ink-primary">
        Let's set up your career
      </h1>
      <p className="mt-4 text-base text-ink-secondary leading-relaxed">
        Takes about a minute. We'll calibrate the tour to your game.
      </p>
      <div className="mt-8 flex justify-end">
        <Button onClick={onContinue}>Get started</Button>
      </div>
    </div>
  );
}
