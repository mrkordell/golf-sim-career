import { appName } from '@golf-sim/shared';

import { apiBaseUrl } from '../../api/client';
import { Card } from '../primitives/Card';

// Hardcoded — apps/web/package.json has no "version" field yet. Update when
// the build pipeline starts stamping a version into the bundle.
const APP_VERSION = '0.1.0-dev';

export function ApplicationCard() {
  return (
    <Card>
      <h2 className="text-lg font-semibold text-ink-primary">Application</h2>
      <dl className="mt-4 grid gap-3 text-sm">
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-ink-secondary">Name</dt>
          <dd className="text-ink-primary">{appName}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-ink-secondary">API base URL</dt>
          <dd className="text-ink-primary tabular break-all text-right">
            {apiBaseUrl || '(same origin)'}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-ink-secondary">Version</dt>
          <dd className="text-ink-primary tabular">{APP_VERSION}</dd>
        </div>
      </dl>
    </Card>
  );
}
