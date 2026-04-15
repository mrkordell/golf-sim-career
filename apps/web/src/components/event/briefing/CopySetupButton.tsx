import { useEffect, useRef, useState } from 'react';

import { Button } from '../../primitives/Button';
import { useBriefingFetcher } from '../../../hooks/useEventBriefing';

type CopySetupButtonProps = {
  eventId: string;
};

const FEEDBACK_MS = 1800;

/**
 * Lazy-fetches /briefing on first click so the clipboard text stays
 * authoritative (single source of truth: the backend-rendered `gsproSetupText`).
 * Subsequent clicks reuse the react-query cache.
 */
export function CopySetupButton({ eventId }: CopySetupButtonProps) {
  const fetchBriefing = useBriefingFetcher(eventId);
  const [state, setState] = useState<'idle' | 'copying' | 'copied' | 'error'>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  const hasClipboard =
    typeof navigator !== 'undefined' &&
    typeof navigator.clipboard?.writeText === 'function';

  async function handleClick() {
    if (!hasClipboard) return;
    setState('copying');
    try {
      const briefing = await fetchBriefing();
      await navigator.clipboard.writeText(briefing.gsproSetupText);
      setState('copied');
    } catch {
      setState('error');
    }
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setState('idle'), FEEDBACK_MS);
  }

  const label =
    state === 'copied'
      ? 'Copied!'
      : state === 'error'
        ? 'Copy failed'
        : state === 'copying'
          ? 'Copying…'
          : 'Copy GSPro setup';

  return (
    <>
      <Button
        variant="ghost"
        onClick={handleClick}
        disabled={!hasClipboard || state === 'copying'}
        aria-label="Copy GSPro setup to clipboard"
      >
        {label}
      </Button>
      <span className="sr-only" aria-live="polite">
        {state === 'copied' ? 'Copied to clipboard' : ''}
      </span>
    </>
  );
}
