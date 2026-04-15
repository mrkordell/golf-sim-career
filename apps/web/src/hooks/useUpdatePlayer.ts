import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Player, UpdatePlayerInput } from '@golf-sim/shared';

import { updatePlayer } from '../api/player';

export function useUpdatePlayer() {
  const qc = useQueryClient();
  return useMutation<Player, Error, UpdatePlayerInput>({
    mutationFn: updatePlayer,
    onSuccess: (player) => {
      qc.setQueryData(['player'], player);
      qc.invalidateQueries({ queryKey: ['bootstrap'] });
      qc.invalidateQueries({ queryKey: ['player'] });
      qc.invalidateQueries({ queryKey: ['scoringHistory'] });
    },
  });
}
