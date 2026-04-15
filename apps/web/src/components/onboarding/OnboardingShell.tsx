import type { ReactNode } from 'react';

import { ProgressDots } from './ProgressDots';

type OnboardingShellProps = {
  step: number;
  totalSteps: number;
  children: ReactNode;
};

export function OnboardingShell({ step, totalSteps, children }: OnboardingShellProps) {
  return (
    <div className="min-h-screen bg-surface-0 text-ink-primary flex flex-col">
      <header className="pt-10 pb-6">
        <div className="max-w-lg mx-auto px-6">
          <p className="text-brand-500 text-xs font-semibold uppercase tracking-[0.22em] text-center mb-5">
            Tour Career · Setup
          </p>
          <ProgressDots current={step} total={totalSteps} />
        </div>
      </header>
      <main className="flex-1 flex items-start justify-center pb-16">
        <div className="w-full max-w-lg mx-auto px-6">
          <div className="card-surface p-8 md:p-10">{children}</div>
        </div>
      </main>
    </div>
  );
}
