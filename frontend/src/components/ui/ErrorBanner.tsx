import { parseApiError } from '../../api/client';

interface ErrorBannerProps {
  error: unknown;
  title?: string;
  onRetry?: () => void;
}

export function ErrorBanner({ error, title, onRetry }: ErrorBannerProps) {
  if (!error) return null;
  const parsed = parseApiError(error);
  const fieldEntries = Object.entries(parsed.fieldErrors);

  return (
    <div
      role="alert"
      className="p-4 my-4"
      style={{
        backgroundColor: 'var(--status-error-bg)',
        border: '1px solid var(--status-error-border)',
        borderRadius: '2px',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--status-error-border)]">
        <div className="flex items-center gap-2.5">
          <span
            className="font-mono-code text-xs px-1.5 py-0.5"
            style={{
              border: '1px solid var(--status-error-border)',
              color: 'var(--status-error)',
              borderRadius: '2px',
            }}
          >
            {String(parsed.status)} {String(parsed.error)}
          </span>
          <span className="text-sm font-semibold text-[var(--status-error)]">
            {title ?? 'Request could not be completed'}
          </span>
        </div>
        {parsed.timestamp && (
          <span className="font-mono-code text-[11px] text-[var(--ink-muted)]">
            {String(parsed.timestamp)}
          </span>
        )}
      </div>

      <p className="mt-2.5 text-sm text-[var(--ink-primary)]">{String(parsed.message)}</p>

      {fieldEntries.length > 0 && (
        <ul className="mt-2.5 space-y-1 text-xs text-[var(--status-error)] list-disc list-inside">
          {fieldEntries.map(([field, msg]) => (
            <li key={field}>
              <span className="font-mono-code font-medium">{field}</span>: {String(msg)}
            </li>
          ))}
        </ul>
      )}

      {onRetry && (
        <div className="mt-3">
          <button type="button" onClick={onRetry} className="btn-outline text-xs">
            Retry request
          </button>
        </div>
      )}
    </div>
  );
}
