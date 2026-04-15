import { Button } from '../primitives/Button';
import { Card } from '../primitives/Card';

export function DataCard() {
  return (
    <Card>
      <h2 className="text-lg font-semibold text-ink-primary">Data</h2>
      <p className="mt-1 text-sm text-ink-secondary">
        Manage your career save state.
      </p>
      <div className="mt-4">
        {/* Placeholder — there's no backend endpoint to reset the session yet.
            Wire up once the API exposes something like DELETE /api/career. */}
        <Button variant="secondary" disabled>
          Reset session
        </Button>
        <p className="mt-2 text-xs text-ink-tertiary">
          Session reset is not available yet.
        </p>
      </div>
    </Card>
  );
}
