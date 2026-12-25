import { Link, useLocation, useNavigate } from 'react-router-dom';
import type { ParsedApiError } from '../../api/client';
import { StatusDot } from '../../components/ui/StatusDot';
import { TagChip } from '../../components/ui/TagChip';

interface ErrorPageProps {
  code: 400 | 404 | 409 | 500;
}

const ERROR_COPY: Record<
  ErrorPageProps['code'],
  { title: string; subtitle: string; hint: string }
> = {
  400: {
    title: 'Bad Request',
    subtitle: 'The server rejected the request parameters or payload format.',
    hint: 'Check field constraints, date formats (YYYY-MM-DD), or pagination bounds.',
  },
  404: {
    title: 'Record Not Found',
    subtitle: 'The requested page or library record does not exist.',
    hint: 'Verify the route path or resource ID and return to the catalog.',
  },
  409: {
    title: 'Conflict',
    subtitle: 'This action conflicts with an existing record or active borrowing rule.',
    hint: 'Common causes: duplicate ISBN/title/email, book already borrowed, or linked dependencies.',
  },
  500: {
    title: 'Server or Network Error',
    subtitle: 'The backend could not be reached or encountered an unexpected failure.',
    hint: 'Confirm Spring Boot is running on port 8080 and PostgreSQL is available.',
  },
};

function safeStr(val: unknown): string | undefined {
  if (typeof val === 'string') return val;
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  if (val && typeof val === 'object') {
    const obj = val as Record<string, unknown>;
    if (typeof obj.message === 'string') return obj.message;
    try {
      return JSON.stringify(val);
    } catch {
      return undefined;
    }
  }
  return undefined;
}

export function ErrorPage({ code }: ErrorPageProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as { apiError?: ParsedApiError } | null;
  const apiError = state?.apiError;
  const copy = ERROR_COPY[code];

  const errorTag = safeStr(apiError?.error) ?? copy.title;
  const errorMessage = safeStr(apiError?.message) ?? copy.subtitle;
  const fieldEntries =
    apiError?.fieldErrors && typeof apiError.fieldErrors === 'object'
      ? Object.entries(apiError.fieldErrors)
      : [];

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-5 py-12 bg-[var(--bg-canvas)]">
      <div className="max-w-xl w-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 rounded-[2px]">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
          <StatusDot tone="error" label={`HTTP ${code}`} />
          <TagChip>{errorTag}</TagChip>
        </div>

        <p className="font-editorial text-6xl font-normal text-[var(--ink-primary)] mt-6 leading-none">
          {code}
        </p>
        <h1 className="text-2xl font-medium text-[var(--ink-primary)] mt-3">{copy.title}</h1>
        <p className="text-sm text-[var(--ink-secondary)] mt-2 leading-relaxed">{errorMessage}</p>

        {fieldEntries.length > 0 && (
          <div className="mt-4 p-3 border border-[var(--status-error-border)] bg-[var(--status-error-bg)] rounded-[2px]">
            <p className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--status-error)] mb-1.5">
              Field Errors
            </p>
            <ul className="space-y-1 text-xs text-[var(--status-error)]">
              {fieldEntries.map(([field, msg]) => (
                <li key={field}>
                  <span className="font-mono-code font-medium">{field}</span>:{' '}
                  {safeStr(msg) ?? 'Invalid value'}
                </li>
              ))}
            </ul>
          </div>
        )}

        <p className="mt-4 text-xs text-[var(--ink-muted)] font-mono-code">{copy.hint}</p>

        <div className="mt-6 pt-5 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-2.5">
          <Link to="/" className="btn-forest text-xs">
            Return to Catalog
          </Link>
          <Link to="/admin" className="btn-outline text-xs">
            Librarian Desk
          </Link>
          <Link to="/admin/routes" className="btn-outline text-xs">
            API Inspector
          </Link>
          {code === 500 && (
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn-outline text-xs ml-auto"
            >
              Try Again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
