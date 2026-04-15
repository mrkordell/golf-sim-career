/**
 * Small formatting helpers used throughout the dashboard.
 */

export function formatToPar(n: number | null | undefined): string {
  if (n === null || n === undefined) return '—';
  if (n === 0) return 'E';
  if (n > 0) return `+${n}`;
  return `${n}`;
}

export function formatMoney(n: number | null | undefined): string {
  if (n === null || n === undefined) return '$0';
  return `$${n.toLocaleString()}`;
}

export function formatPosition(value: number | string | null | undefined): string {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'string') return value;
  return `${value}`;
}

export function formatRoundDots(rounds: Array<number | null>): { completed: boolean[] } {
  return { completed: rounds.map((round) => round !== null) };
}

export function toParTone(n: number | null | undefined): 'under' | 'over' | 'even' | 'none' {
  if (n === null || n === undefined) return 'none';
  if (n < 0) return 'under';
  if (n > 0) return 'over';
  return 'even';
}
