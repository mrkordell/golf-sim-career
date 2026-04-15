import { HandicapSlider } from './HandicapSlider';
import { StepNav } from './StepNav';

type HandicapStepProps = {
  value: number;
  onChange: (n: number) => void;
  onBack: () => void;
  onContinue: () => void;
};

export function HandicapStep({ value, onChange, onBack, onContinue }: HandicapStepProps) {
  return (
    <div>
      <h2 className="text-2xl font-semibold tracking-tight text-ink-primary">
        What's your handicap?
      </h2>
      <p className="mt-2 text-sm text-ink-secondary">
        We'll recalibrate as you post rounds.
      </p>

      <div className="mt-8">
        <HandicapSlider value={value} onChange={onChange} />
      </div>

      <StepNav onBack={onBack} onContinue={onContinue} />
    </div>
  );
}
