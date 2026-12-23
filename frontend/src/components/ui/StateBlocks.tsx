import type { ReactNode } from 'react';

export function LoadingState({ message = 'Loading records…' }: { message?: string }) {
  return (
    <div className="py-12 border-t border-b border-[var(--border-hairline)] text-sm text-[var(--ink-muted)] font-mono-code">
      {message}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="py-12 px-6 border border-[var(--border-hairline)] bg-[var(--bg-surface)] rounded-[2px]">
      <h3 className="text-lg font-medium text-[var(--ink-primary)]">{title}</h3>
      {description && (
        <p className="mt-1.5 text-sm text-[var(--ink-muted)] max-w-lg">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function EditorialPageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="pb-5 mb-6 border-b border-[var(--border-hairline)] flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="font-mono-code text-[11px] uppercase tracking-[0.1em] text-[var(--ink-muted)] mb-1">
            {eyebrow}
          </p>
        )}
        <h1 className="text-3xl font-medium text-[var(--ink-primary)] leading-tight">{title}</h1>
        {subtitle && (
          <p className="mt-1.5 text-sm text-[var(--ink-secondary)] max-w-2xl">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2.5 flex-wrap">{actions}</div>}
    </header>
  );
}
