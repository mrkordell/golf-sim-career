/**
 * Tiny localStorage-backed flag store for one-shot reveal moments (cut
 * takeover, recap takeover). Namespaced per-event so future seasons don't
 * leak state. SSR-safe: guards every `localStorage` access because the app
 * is SPA-only today but we want the module to be importable from any layer.
 */

export type SeenKey = 'cutSeenAt' | 'recapSeenAt';

const NAMESPACE = 'golf-sim:seen';

function storageKey(key: SeenKey, eventId: string): string {
  return `${NAMESPACE}:${key}:${eventId}`;
}

function getStorage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

export function markSeen(key: SeenKey, eventId: string): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(storageKey(key, eventId), new Date().toISOString());
  } catch {
    /* quota / privacy mode — silently ignore */
  }
}

export function hasSeen(key: SeenKey, eventId: string): boolean {
  const storage = getStorage();
  if (!storage) return false;
  try {
    return storage.getItem(storageKey(key, eventId)) !== null;
  } catch {
    return false;
  }
}
