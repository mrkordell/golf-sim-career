type QualificationBadgeProps = {
  qualified: boolean;
  reason: string | null;
};

/**
 * Specialized chip wrapper — qualified (brand green) vs not qualified
 * (neutral). Per Tony's rules, we don't reach for a variant string on the
 * generic Chip for this domain concept.
 */
export function QualificationBadge({ qualified, reason }: QualificationBadgeProps) {
  if (qualified) {
    return (
      <span
        className="pill-base bg-brand-600/20 text-brand-400 border border-brand-500/40"
        title={reason ?? undefined}
        aria-label={reason ? `Qualified — ${reason}` : 'Qualified'}
      >
        Qualified
      </span>
    );
  }

  return (
    <span
      className="pill-base bg-surface-2 text-ink-tertiary border border-hairline"
      title={reason ?? undefined}
      aria-label={reason ? `Not qualified — ${reason}` : 'Not qualified'}
    >
      Not qualified
    </span>
  );
}
