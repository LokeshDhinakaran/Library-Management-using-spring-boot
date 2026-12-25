import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom';
import { parseApiError } from '../../api/client';
import { StatusDot } from '../../components/ui/StatusDot';

export function RouteErrorBoundary() {
  const error = useRouteError();

  let statusCode = 500;
  let title = 'Unexpected Route Error';
  let message = 'Something went wrong while rendering this route.';

  if (isRouteErrorResponse(error)) {
    statusCode = error.status;
    title = error.statusText || title;
    message = typeof error.data === 'string' ? error.data : message;
  } else if (error) {
    const parsed = parseApiError(error);
    statusCode = parsed.status;
    title = String(parsed.error);
    message = String(parsed.message);
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-5 py-12 bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <div className="max-w-lg w-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 rounded-[2px]">
        <StatusDot tone="error" label={`Route Boundary · ${statusCode}`} />
        <h1 className="text-3xl font-medium mt-4">{title}</h1>
        <p className="text-sm text-[var(--ink-secondary)] mt-2 leading-relaxed">{message}</p>
        <div className="mt-6 pt-4 border-t border-[var(--border-hairline)] flex gap-3">
          <Link to="/" className="btn-forest text-xs">
            Go Home
          </Link>
          <Link to="/admin/routes" className="btn-outline text-xs">
            API Inspector
          </Link>
        </div>
      </div>
    </div>
  );
}
