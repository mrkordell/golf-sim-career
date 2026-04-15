import { Card } from '../primitives/Card';

export function AboutCard() {
  return (
    <Card>
      <h2 className="text-lg font-semibold text-ink-primary">About</h2>
      <p className="mt-3 text-sm text-ink-primary leading-relaxed">
        Turn backyard sim golf into a long-form tour career.
      </p>
      <p className="mt-4 text-xs text-ink-tertiary">
        README: <code className="tabular">README.md</code>
      </p>
    </Card>
  );
}
