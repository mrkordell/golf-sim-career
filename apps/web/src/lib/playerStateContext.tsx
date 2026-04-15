import { createContext, useContext, type ReactNode } from 'react';

import type { PlayerState } from './playerState';

const PlayerStateContext = createContext<PlayerState | null>(null);

type ProviderProps = {
  value: PlayerState;
  children: ReactNode;
};

export function PlayerStateProvider({ value, children }: ProviderProps) {
  return (
    <PlayerStateContext.Provider value={value}>{children}</PlayerStateContext.Provider>
  );
}

/**
 * Read the resolved player state. Returns `idle` if the provider isn't
 * mounted (e.g. in tests) so callers never have to null-check.
 */
export function usePlayerState(): PlayerState {
  const ctx = useContext(PlayerStateContext);
  return ctx ?? { kind: 'idle' };
}
