/**
 * Per-hole pars aren't in the event payload yet — only the course total. We
 * pick a flat average so the UI can still show a "Par P" label and compute
 * to-par on the fly. When real hole pars ship we swap this implementation
 * out without touching callers.
 */
export function holeParFor(coursePar: number, _holeIndex: number): number {
  // holeIndex kept for future use once per-hole pars exist.
  const avg = coursePar / 18;
  return Math.max(3, Math.min(5, Math.round(avg)));
}

export function holeParPrefix(coursePar: number, holesCompleted: number): number {
  let total = 0;
  for (let i = 1; i <= holesCompleted; i += 1) total += holeParFor(coursePar, i);
  return total;
}
