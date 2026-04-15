import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CreatePlayerInput, Player } from '@golf-sim/shared';

import { createPlayer } from '../api/player';

export function useCreatePlayer() {
  const qc = useQueryClient();
  return useMutation<Player, Error, CreatePlayerInput>({
    mutationFn: createPlayer,
    onSuccess: (player) => {
      qc.setQueryData(['player'], player);
      qc.invalidateQueries({ queryKey: ['bootstrap'] });
      qc.invalidateQueries({ queryKey: ['player'] });
    },
  });
}
