import { CareerHubHome } from '../components/home/CareerHubHome';

/**
 * The dashboard is now a thin shim around the Career Hub home — a multi-region
 * dashboard where the PlayerState resolver drives the Next Action card and
 * which ambient regions render. Reveal takeovers (cut, recap, simulate) still
 * mount at AppShell and layer above the hub.
 */
export function Dashboard() {
  return <CareerHubHome />;
}
