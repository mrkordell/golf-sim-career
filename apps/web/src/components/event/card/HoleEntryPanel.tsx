import { useEffect, useState } from 'react';

import { Button } from '../../primitives/Button';
import { Card } from '../../primitives/Card';
import { QuickScoreButtons } from './QuickScoreButtons';
import { StrokesStepper } from './StrokesStepper';

type HoleEntryPanelProps = {
  holeNumber: number;
  par: number;
  submitting: boolean;
  onSubmit: (strokes: number) => void;
};

export function HoleEntryPanel({
  holeNumber,
  par,
  submitting,
  onSubmit,
}: HoleEntryPanelProps) {
  const [strokes, setStrokes] = useState<number>(par);

  // Default back to par whenever we advance to a new hole.
  useEffect(() => {
    setStrokes(par);
  }, [holeNumber, par]);

  const handleSubmit = () => onSubmit(strokes);

  return (
    <Card className="flex flex-col gap-5">
      <div className="flex items-baseline justify-between">
        <h3 className="text-2xl font-semibold text-ink-primary">
          Hole {holeNumber}
        </h3>
        <span className="text-sm text-ink-secondary">Par {par}</span>
      </div>

      <StrokesStepper
        value={strokes}
        onChange={setStrokes}
        holeNumber={holeNumber}
        disabled={submitting}
        onSubmit={handleSubmit}
      />

      <QuickScoreButtons par={par} disabled={submitting} onPick={setStrokes} />

      <Button
        onClick={handleSubmit}
        disabled={submitting}
        className="w-full h-12 text-base"
      >
        {submitting ? 'Posting…' : `Post Hole ${holeNumber}`}
      </Button>
    </Card>
  );
}
