import type { ImportRecord } from '@golf-sim/shared';

/**
 * Specialized chip wrappers per import status — one component per variant
 * rather than a single `status={...}` prop with an internal switch. Tony's
 * rule: explicit wrappers > flag forests.
 */

export function PendingChip() {
  return (
    <span className="pill-base bg-cut-line/15 text-cut-line border border-cut-line/30">
      Pending
    </span>
  );
}

export function NeedsReviewChip() {
  return (
    <span className="pill-base bg-cut-line/15 text-cut-line border border-cut-line/30">
      Needs review
    </span>
  );
}

export function ParsedChip() {
  return (
    <span className="pill-base bg-brand-600/20 text-brand-400 border border-brand-500/40">
      Parsed
    </span>
  );
}

export function ErroredChip() {
  return (
    <span className="pill-base bg-signal-danger/15 text-signal-danger border border-signal-danger/30">
      Failed
    </span>
  );
}

type StatusChipProps = {
  status: ImportRecord['status'];
};

/**
 * Convenience dispatcher that picks the correct specialized chip for a given
 * status. Kept intentionally tiny — no styling logic here, just mapping.
 */
export function ImportStatusChip({ status }: StatusChipProps) {
  if (status === 'parsed') return <ParsedChip />;
  if (status === 'failed') return <ErroredChip />;
  if (status === 'needs_review') return <NeedsReviewChip />;
  return <PendingChip />;
}
