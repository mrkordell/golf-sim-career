import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  children: ReactNode;
};

const styles: Record<Variant, string> = {
  primary:
    'bg-brand-500 text-surface-0 hover:bg-brand-400 font-semibold shadow-[0_10px_30px_-10px_rgba(47,179,122,0.6)]',
  secondary:
    'bg-surface-2 text-ink-primary border border-hairline hover:bg-surface-3',
  ghost: 'bg-transparent text-ink-secondary hover:text-ink-primary',
};

/**
 * Three variants earn an enum because they truly differ in role (primary CTA,
 * neutral action, in-flow link-like). Anything beyond these should be a new
 * specialized wrapper rather than another variant string.
 */
export function Button({
  variant = 'primary',
  className = '',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      className={`focus-ring inline-flex items-center justify-center gap-2 rounded-[10px] px-4 py-2.5 text-sm transition disabled:opacity-50 disabled:cursor-not-allowed ${styles[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
