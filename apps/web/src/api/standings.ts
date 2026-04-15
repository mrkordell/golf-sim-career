import { standingsResponseSchema, type StandingsResponse } from '@golf-sim/shared';

import { request } from './client';

export function fetchStandings(): Promise<StandingsResponse> {
  return request('/api/standings/current', undefined, standingsResponseSchema);
}
