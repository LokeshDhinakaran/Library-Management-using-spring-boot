import axios from 'axios';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Guard against static-host SPA HTML fallbacks returning 200 text/html for /api/* calls
apiClient.interceptors.response.use((response) => {
  const contentType = String(response.headers?.['content-type'] ?? '').toLowerCase();
  if (contentType.includes('text/html') && typeof response.data === 'string') {
    return Promise.reject(
      new Error(
        'API endpoint returned HTML instead of JSON. Ensure Spring Boot is reachable and VITE_API_BASE_URL or /api proxy is configured.'
      )
    );
  }
  return response;
});

export interface ParsedApiError {
  status: number;
  error: string;
  message: string;
  timestamp?: string;
  fieldErrors: Record<string, string>;
  isNetworkError: boolean;
}

function toSafeText(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    if (typeof obj.message === 'string' && obj.message.trim()) {
      return typeof obj.code === 'string' && obj.code.trim()
        ? `${obj.code}: ${obj.message}`
        : obj.message;
    }
    if (typeof obj.code === 'string' && obj.code.trim()) {
      return obj.code;
    }
    try {
      return JSON.stringify(value);
    } catch {
      return undefined;
    }
  }
  return undefined;
}

function sanitizeFieldErrors(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const safe = toSafeText(v);
    if (safe) result[k] = safe;
  }
  return result;
}

export function parseApiError(err: unknown): ParsedApiError {
  if (axios.isAxiosError(err)) {
    if (!err.response) {
      return {
        status: 500,
        error: 'Network Error',
        message:
          toSafeText(err.message) ??
          'Unable to reach the library server. Ensure Spring Boot is running on port 8080.',
        fieldErrors: {},
        isNetworkError: true,
      };
    }

    const httpStatus = err.response.status;
    const rawData = err.response.data;

    if (rawData && typeof rawData === 'object' && !Array.isArray(rawData)) {
      const data = rawData as Record<string, unknown>;
      const nestedErr =
        data.error && typeof data.error === 'object'
          ? (data.error as Record<string, unknown>)
          : null;

      const parsedStatus = typeof data.status === 'number' ? data.status : httpStatus;
      const parsedError =
        (typeof data.error === 'string' && data.error.trim() ? data.error : undefined) ??
        (nestedErr && typeof nestedErr.code === 'string' ? nestedErr.code : undefined) ??
        toSafeText(data.code) ??
        toSafeText(err.response.statusText) ??
        'Request Failed';

      const parsedMessage =
        toSafeText(data.message) ??
        (nestedErr ? toSafeText(nestedErr.message) : undefined) ??
        toSafeText(err.message) ??
        'An error occurred while processing the request.';

      return {
        status: parsedStatus,
        error: parsedError,
        message: parsedMessage,
        timestamp: typeof data.timestamp === 'string' ? data.timestamp : undefined,
        fieldErrors: sanitizeFieldErrors(data.fieldErrors),
        isNetworkError: false,
      };
    }

    return {
      status: httpStatus,
      error: toSafeText(err.response.statusText) ?? 'Request Failed',
      message: toSafeText(err.message) ?? 'An error occurred while processing the request.',
      fieldErrors: {},
      isNetworkError: false,
    };
  }

  if (err instanceof Error) {
    return {
      status: 500,
      error: 'Application Error',
      message: toSafeText(err.message) ?? 'An unexpected application error occurred.',
      fieldErrors: {},
      isNetworkError: false,
    };
  }

  if (err && typeof err === 'object') {
    const obj = err as Record<string, unknown>;
    return {
      status: typeof obj.status === 'number' ? obj.status : 500,
      error: toSafeText(obj.error) ?? toSafeText(obj.code) ?? 'Application Error',
      message: toSafeText(obj.message) ?? toSafeText(obj) ?? 'An unexpected error occurred.',
      fieldErrors: sanitizeFieldErrors(obj.fieldErrors),
      isNetworkError: false,
    };
  }

  return {
    status: 500,
    error: 'Unknown Error',
    message: toSafeText(err) ?? 'An unexpected error occurred.',
    fieldErrors: {},
    isNetworkError: false,
  };
}

export function isNotFoundError(err: unknown): boolean {
  return parseApiError(err).status === 404;
}

export function isServerOrNetworkError(err: unknown): boolean {
  const parsed = parseApiError(err);
  return parsed.isNetworkError || parsed.status >= 500;
}
