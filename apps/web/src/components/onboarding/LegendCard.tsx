import { Flame } from 'lucide-react';

import { DifficultyCard } from './DifficultyCard';

type LegendCardProps = {
  selected: boolean;
  onSelect: () => void;
};

export function LegendCard({ selected, onSelect }: LegendCardProps) {
  return (
    <DifficultyCard
      title="Legend"
      description="Brutal. The field plays its best every week."
      icon={Flame}
      selected={selected}
      onSelect={onSelect}
    />
  );
}
