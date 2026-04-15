import { Link, type LinkProps } from '@tanstack/react-router';
import type { ReactNode } from 'react';

type NavLinkProps = {
  to: LinkProps['to'];
  params?: LinkProps['params'];
  children: ReactNode;
};

export function NavLink({ to, params, children }: NavLinkProps) {
  return (
    <Link
      to={to}
      params={params}
      className="relative px-3 py-2 text-sm text-ink-secondary hover:text-ink-primary focus-ring rounded-md transition-colors"
      activeProps={{
        className:
          'relative px-3 py-2 text-sm text-ink-primary focus-ring rounded-md transition-colors',
      }}
    >
      {({ isActive }) => (
        <>
          <span>{children}</span>
          {isActive ? (
            <span
              aria-hidden
              className="absolute left-3 right-3 -bottom-[14px] h-[2px] bg-brand-500"
            />
          ) : null}
        </>
      )}
    </Link>
  );
}
