import {
  advanceClockInputSchema,
  advanceClockResponseSchema,
  briefingResponseSchema,
  eventDetailSchema,
  holeSubmissionSchema,
  roundSubmissionSchema,
  type BriefingResponse,
  type EventDetail,
} from '@golf-sim/shared';

import { request } from './client';

export function fetchCurrentEvent(): Promise<EventDetail> {
  return request('/api/events/current', undefined, eventDetailSchema);
}

export function fetchEvent(id: string): Promise<EventDetail> {
  return request(`/api/events/${id}`, undefined, eventDetailSchema);
}

export function fetchEventBriefing(eventId: string): Promise<BriefingResponse> {
  return request(`/api/events/${eventId}/briefing`, undefined, briefingResponseSchema);
}

export function submitRound(id: string, strokes: number): Promise<EventDetail> {
  const body = roundSubmissionSchema.parse({ strokes });

  return request(
    `/api/events/${id}/rounds`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
    eventDetailSchema,
  );
}

export function startRound(eventId: string, roundNumber: number): Promise<EventDetail> {
  return request(
    `/api/events/${eventId}/rounds/${roundNumber}/start`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    },
    eventDetailSchema,
  );
}

export function advanceRoundClock(
  eventId: string,
  roundNumber: number,
  toWallClock?: string,
): Promise<EventDetail> {
  const body = advanceClockInputSchema.parse(
    toWallClock ? { toWallClock } : {},
  );

  return request(
    `/api/events/${eventId}/rounds/${roundNumber}/advance-clock`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
    advanceClockResponseSchema,
  );
}

export function submitHole(
  eventId: string,
  roundNumber: number,
  holeIndex: number,
  strokes: number,
): Promise<EventDetail> {
  const body = holeSubmissionSchema.parse({ holeIndex, strokes });

  return request(
    `/api/events/${eventId}/rounds/${roundNumber}/holes`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
    eventDetailSchema,
  );
}
