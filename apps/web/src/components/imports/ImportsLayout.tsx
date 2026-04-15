import { useDashboardData } from '../../hooks/useDashboardData';
import { ImportQueueList } from './ImportQueueList';
import { NewImportCard } from './NewImportCard';

export function ImportsLayout() {
  const { imports, isLoading, error } = useDashboardData();

  if (error) {
    return (
      <div className="card-surface p-8">
        <h1 className="text-xl text-signal-danger">Unable to load imports</h1>
        <p className="text-ink-secondary mt-2">{error}</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <header>
        <h1 className="text-3xl font-semibold text-ink-primary">Imports</h1>
        <p className="text-ink-secondary mt-1">
          GSPro scorecards and manual file uploads.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
        <div>
          <NewImportCard />
        </div>
        <div>
          {isLoading ? (
            <div className="card-surface p-8">
              <p className="text-ink-secondary">Loading queue…</p>
            </div>
          ) : (
            <ImportQueueList imports={imports?.imports ?? []} />
          )}
        </div>
      </div>
    </div>
  );
}
