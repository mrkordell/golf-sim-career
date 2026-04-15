import { Link, type LinkProps } from '@tanstack/react-router';
import type { ReactNode } from 'react';

type EventTabLinkProps = {
  to: LinkProps['to'];
  params: LinkProps['params'];
  children: ReactNode;
};

/**
 * Route-driven tab link. Active state comes from the URL, not local state —
 * so deep links and refreshes land on the right tab.
 */
export function EventTabLink({ to, params, children }: EventTabLinkProps) {
  return (
    <Link
      to={to}
      params={params}
      className="relative px-4 py-3 text-sm text-ink-secondary hover:text-ink-primary focus-ring transition-colors"
      activeProps={{
        className:
          'relative px-4 py-3 text-sm text-ink-primary focus-ring transition-colors',
      }}
    >
      {({ isActive }) => (
        <>
          <span>{children}</span>
          {isActive ? (
            <span
              aria-hidden
              className="absolute left-3 right-3 bottom-0 h-[2px] bg-brand-500"
            />
          ) : null}
        </>
      )}
    </Link>
  );
}
