import axios from 'axios';
import type { ApiErrorResponse } from '../types/api';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

export interface ParsedApiError {
  status: number;
  error: string;
  message: string;
  timestamp?: string;
  fieldErrors: Record<string, string>;
  isNetworkError: boolean;
}

export function parseApiError(err: unknown): ParsedApiError {
  if (axios.isAxiosError(err)) {
    if (!err.response) {
      return {
        status: 500,
        error: 'Network Error',
        message:
          err.message ||
          'Unable to reach the library server. Ensure Spring Boot is running on port 8080.',
        fieldErrors: {},
        isNetworkError: true,
      };
    }

    const status = err.response.status;
    const data = err.response.data as Partial<ApiErrorResponse> | undefined;

    return {
      status: data?.status ?? status,
      error: data?.error ?? err.response.statusText ?? 'Request Failed',
      message: data?.message ?? err.message ?? 'An error occurred while processing the request.',
      timestamp: data?.timestamp,
      fieldErrors: data?.fieldErrors ?? {},
      isNetworkError: false,
    };
  }

  if (err instanceof Error) {
    return {
      status: 500,
      error: 'Application Error',
      message: err.message,
      fieldErrors: {},
      isNetworkError: false,
    };
  }

  return {
    status: 500,
    error: 'Unknown Error',
    message: 'An unexpected error occurred.',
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
