import type { PlayingPartner } from '@golf-sim/shared';

import { Chip } from '../../primitives/Chip';

type PlayingPartnerListProps = {
  partners: PlayingPartner[];
};

function formatHandicap(index: number | null | undefined): string | null {
  if (index === null || index === undefined) return null;
  if (index <= 0) return `+${Math.abs(index).toFixed(1)}`;
  return index.toFixed(1);
}

export function PlayingPartnerList({ partners }: PlayingPartnerListProps) {
  if (partners.length === 0) {
    return <p className="text-sm text-ink-tertiary">Solo group</p>;
  }

  return (
    <ul className="flex flex-wrap gap-1.5">
      {partners.map((partner) => {
        const hcp = formatHandicap(partner.handicapIndex);
        return (
          <li key={partner.competitorId}>
            <Chip className="text-xs">
              <span className="text-ink-primary">{partner.name}</span>
              {hcp ? <span className="text-ink-tertiary ml-1 tabular-nums">{hcp}</span> : null}
            </Chip>
          </li>
        );
      })}
    </ul>
  );
}
