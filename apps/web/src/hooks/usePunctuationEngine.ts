import type { EventDetail } from '@golf-sim/shared';
import { useCallback, useEffect, useRef, useState } from 'react';

import {
  detectMoments,
  hasSeenProjectedCut,
  type MomentData,
} from '../lib/punctuation';

/**
 * Watches the event detail across renders, diffs the human's
 * `currentRoundHoleScores` to spot new holes, and emits punctuation moments
 * with their own TTLs. Deterministic: de-dupes by moment id using a Set so
 * the same hole never fires twice in a session.
 */
export function usePunctuationEngine(event: EventDetail | null | undefined) {
  const prevRef = useRef<EventDetail | null>(null);
  const firedIdsRef = useRef<Set<string>>(new Set());
  const [active, setActive] = useState<MomentData[]>([]);

  useEffect(() => {
    if (!event) return;
    const fresh = detectMoments(prevRef.current, event, {
      hasSeenProjectedCut,
    });
    prevRef.current = event;

    if (fresh.length === 0) return;
    const unseen = fresh.filter((m) => !firedIdsRef.current.has(m.id));
    if (unseen.length === 0) return;
    unseen.forEach((m) => firedIdsRef.current.add(m.id));
    setActive((prev) => [...prev, ...unseen]);
  }, [event]);

  const expire = useCallback((id: string) => {
    setActive((prev) => prev.filter((m) => m.id !== id));
  }, []);

  return { moments: active, expire };
}
