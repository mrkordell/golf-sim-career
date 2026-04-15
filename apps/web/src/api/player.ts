import {
  createPlayerInputSchema,
  playerSchema,
  scoringHistoryResponseSchema,
  updatePlayerInputSchema,
  type CreatePlayerInput,
  type Player,
  type ScoringHistoryEntry,
  type UpdatePlayerInput,
} from '@golf-sim/shared';

import { apiBaseUrl, request } from './client';

export async function fetchPlayer(): Promise<Player | null> {
  const response = await fetch(`${apiBaseUrl}/api/player`);
  if (response.status === 404) {
    return null;
  }
  const rawBody = await response.text();
  const payload = rawBody.length > 0 ? JSON.parse(rawBody) : null;
  if (!response.ok) {
    const message =
      typeof payload?.message === 'string'
        ? payload.message
        : `Request to /api/player failed with status ${response.status}`;
    throw new Error(message);
  }
  return playerSchema.parse(payload);
}

export function createPlayer(input: CreatePlayerInput): Promise<Player> {
  const body = createPlayerInputSchema.parse(input);
  return request(
    '/api/player',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
    playerSchema,
  );
}

export function updatePlayer(patch: UpdatePlayerInput): Promise<Player> {
  const body = updatePlayerInputSchema.parse(patch);
  return request(
    '/api/player',
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
    playerSchema,
  );
}

export async function fetchScoringHistory(): Promise<ScoringHistoryEntry[]> {
  const res = await request(
    '/api/player/scoring-history',
    undefined,
    scoringHistoryResponseSchema,
  );
  return res.entries;
}
