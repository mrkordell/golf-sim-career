import { bootstrapResponseSchema, type BootstrapResponse } from '@golf-sim/shared';

import { request } from './client';

export function fetchBootstrap(): Promise<BootstrapResponse> {
  return request('/api/bootstrap', undefined, bootstrapResponseSchema);
}
