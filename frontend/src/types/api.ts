export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
}

export type ValidationErrors = Record<string, string[]>;

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors: ValidationErrors;
}

export interface ParsedApiError {
  status: number | null;
  message: string;
  fieldErrors: Record<string, string>;
}
