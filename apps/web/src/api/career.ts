import { careerStatusSchema, type CareerStatus } from '@golf-sim/shared';

import { request } from './client';

export function fetchCareerStatus(): Promise<CareerStatus> {
  return request('/api/career-status', undefined, careerStatusSchema);
}
