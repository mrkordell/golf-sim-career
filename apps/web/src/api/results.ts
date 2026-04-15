import { eventResultsResponseSchema, type EventResultsResponse } from '@golf-sim/shared';

import { request } from './client';

export function fetchResults(): Promise<EventResultsResponse> {
  return request('/api/results', undefined, eventResultsResponseSchema);
}
