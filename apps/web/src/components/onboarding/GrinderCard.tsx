import { Target } from 'lucide-react';

import { DifficultyCard } from './DifficultyCard';

type GrinderCardProps = {
  selected: boolean;
  onSelect: () => void;
};

export function GrinderCard({ selected, onSelect }: GrinderCardProps) {
  return (
    <DifficultyCard
      title="Grinder"
      description="Realistic pro difficulty. Default."
      icon={Target}
      selected={selected}
      onSelect={onSelect}
    />
  );
}
