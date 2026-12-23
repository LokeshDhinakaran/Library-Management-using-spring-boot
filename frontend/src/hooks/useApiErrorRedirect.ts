import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { parseApiError } from '../api/client';

/**
 * Redirects to /404 on resource-not-found or /500 on unexpected server/network failures
 * during primary page resource loads.
 */
export function useApiErrorRedirect(error: unknown, enabled = true) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!enabled || !error) return;
    const parsed = parseApiError(error);
    if (parsed.status === 404) {
      navigate('/404', { replace: true, state: { apiError: parsed } });
    } else if (parsed.isNetworkError || parsed.status >= 500) {
      navigate('/500', { replace: true, state: { apiError: parsed } });
    }
  }, [error, enabled, navigate]);
}
