import { createRootRoute, createRoute, createRouter, Outlet, redirect, useMatches } from '@tanstack/react-router';

import { AppShell } from '../components/shell/AppShell';
import { EventLayout } from '../components/event/EventLayout';
import { Dashboard } from '../routes/dashboard';
import { EventIndexRedirect } from '../routes/events/EventIndexRedirect';
import { LeaderboardPage } from '../routes/events/LeaderboardPage';
import { PreviewPage } from '../components/event/preview/PreviewPage';
import { RoundCardPage } from '../components/event/card/RoundCardPage';
import { RecapPage } from '../components/event/recap/RecapPage';
import { ImportsPage } from '../routes/imports';
import { SchedulePage } from '../routes/schedule';
import { SettingsPage } from '../routes/settings';
import { StandingsLayoutRoute } from '../routes/standings';
import { PlayerLayoutRoute } from '../routes/player';
import { OnboardingPage } from '../routes/onboarding';

/**
 * Root picks between the authenticated AppShell (TopNav + EventRail + guard)
 * and a bare Outlet used by the onboarding flow. The onboarding route opts out
 * of the shell by setting `staticData.bareLayout = true` so this root
 * component can flip chrome on/off without a deep route tree split.
 */
function RootLayout() {
  const matches = useMatches();
  const bare = matches.some((m) => (m.staticData as { bareLayout?: boolean } | undefined)?.bareLayout);
  if (bare) return <Outlet />;
  return <AppShell />;
}

const rootRoute = createRootRoute({
  component: RootLayout,
});

const onboardingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/onboarding',
  component: OnboardingPage,
  staticData: { bareLayout: true },
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: Dashboard,
});

const scheduleRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/schedule',
  component: SchedulePage,
});

const importsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/imports',
  component: ImportsPage,
});

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/settings',
  component: SettingsPage,
});

const eventLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/events/$eventId',
  component: EventLayout,
});

const eventIndexRoute = createRoute({
  getParentRoute: () => eventLayoutRoute,
  path: '/',
  component: EventIndexRedirect,
});

const eventPreviewRoute = createRoute({
  getParentRoute: () => eventLayoutRoute,
  path: 'preview',
  component: PreviewPage,
});

const eventLeaderboardRoute = createRoute({
  getParentRoute: () => eventLayoutRoute,
  path: 'leaderboard',
  component: LeaderboardPage,
});

const eventCardRoute = createRoute({
  getParentRoute: () => eventLayoutRoute,
  path: 'card',
  component: RoundCardPage,
});

const eventRecapRoute = createRoute({
  getParentRoute: () => eventLayoutRoute,
  path: 'recap',
  component: RecapPage,
});

const standingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/standings',
  component: StandingsLayoutRoute,
});

// Legacy sub-paths now merged into the /standings segmented control. Redirect
// old URLs so bookmarks keep working.
const standingsSplatRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/standings/$',
  beforeLoad: () => {
    throw redirect({ to: '/standings' });
  },
  component: () => null,
});

const playerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/player',
  component: PlayerLayoutRoute,
});

const playerSplatRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/player/$',
  beforeLoad: () => {
    throw redirect({ to: '/player' });
  },
  component: () => null,
});

const routeTree = rootRoute.addChildren([
  onboardingRoute,
  dashboardRoute,
  scheduleRoute,
  importsRoute,
  settingsRoute,
  eventLayoutRoute.addChildren([
    eventIndexRoute,
    eventPreviewRoute,
    eventLeaderboardRoute,
    eventCardRoute,
    eventRecapRoute,
  ]),
  standingsRoute,
  standingsSplatRoute,
  playerRoute,
  playerSplatRoute,
]);

export const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
