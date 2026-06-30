export const TODOS_API_ERROR = {
  requestFailed: 'request_failed',
  invalidResponse: 'invalid_response',
  validationFailed: 'validation_failed',
} as const;

export type TodosApiError =
  | { type: typeof TODOS_API_ERROR.requestFailed; message: string }
  | { type: typeof TODOS_API_ERROR.invalidResponse; message?: string }
  | { type: typeof TODOS_API_ERROR.validationFailed; message: string };

export function requestFailedError(message: string): TodosApiError {
  return { type: TODOS_API_ERROR.requestFailed, message };
}

export function invalidResponseError(): TodosApiError {
  return { type: TODOS_API_ERROR.invalidResponse };
}

export function validationFailedError(message: string): TodosApiError {
  return { type: TODOS_API_ERROR.validationFailed, message };
}
