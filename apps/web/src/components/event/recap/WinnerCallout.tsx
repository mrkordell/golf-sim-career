import { formatToPar } from '../../../lib/format';

type WinnerCalloutProps = {
  name: string;
  scoreToPar: number;
};

export function WinnerCallout({ name, scoreToPar }: WinnerCalloutProps) {
  return (
    <div className="rounded-[14px] border border-gold-500/40 bg-gold-500/10 px-5 py-4 flex items-center justify-between gap-4">
      <div>
        <p className="text-[11px] uppercase tracking-wider text-gold-500">Winner</p>
        <p className="text-lg font-semibold text-ink-primary mt-1">{name}</p>
      </div>
      <p className="font-mono tabular text-xl text-gold-500">{formatToPar(scoreToPar)}</p>
    </div>
  );
}
