import { AboutCard } from './AboutCard';
import { ApplicationCard } from './ApplicationCard';
import { DataCard } from './DataCard';
import { ProfileCard } from './ProfileCard';
import { RecentRoundsCard } from './RecentRoundsCard';

export function SettingsLayout() {
  return (
    <div className="grid gap-6 max-w-2xl">
      <header>
        <h1 className="text-3xl font-semibold text-ink-primary">Settings</h1>
        <p className="text-ink-secondary mt-1">
          Configuration and metadata for this career session.
        </p>
      </header>

      <ProfileCard />
      <RecentRoundsCard />
      <ApplicationCard />
      <DataCard />
      <AboutCard />
    </div>
  );
}
