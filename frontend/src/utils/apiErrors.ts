import axios from 'axios';
import type { ApiErrorResponse, ParsedApiError } from '../types/api';

export function parseApiError(error: unknown): ParsedApiError {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const status = error.response?.status ?? null;
    const payload = error.response?.data;
    const fieldErrors: Record<string, string> = {};

    if (payload?.errors && typeof payload.errors === 'object') {
      for (const [field, messages] of Object.entries(payload.errors)) {
        if (Array.isArray(messages) && messages.length > 0) {
          fieldErrors[field] = messages[0];
        }
      }
    }

    if (payload?.message) {
      return {
        status,
        message: payload.message,
        fieldErrors,
      };
    }

    if (!error.response) {
      return {
        status: null,
        message: 'Unable to reach the server. Please check your connection and try again.',
        fieldErrors: {},
      };
    }

    return {
      status,
      message: 'An unexpected error occurred. Please try again.',
      fieldErrors,
    };
  }

  return {
    status: null,
    message: 'An unexpected error occurred. Please try again.',
    fieldErrors: {},
  };
}
