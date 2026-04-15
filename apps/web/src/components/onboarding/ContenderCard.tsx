import { Crosshair } from 'lucide-react';

import { DifficultyCard } from './DifficultyCard';

type ContenderCardProps = {
  selected: boolean;
  onSelect: () => void;
};

export function ContenderCard({ selected, onSelect }: ContenderCardProps) {
  return (
    <DifficultyCard
      title="Contender"
      description="Slightly favorable — the field doesn't always play its best."
      icon={Crosshair}
      selected={selected}
      onSelect={onSelect}
    />
  );
}
