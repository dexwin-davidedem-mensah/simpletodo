export const INFRASTRUCTURE_ERROR = {
  serviceUnavailable: 'service_unavailable',
} as const;

export type InfrastructureError = {
  type: typeof INFRASTRUCTURE_ERROR.serviceUnavailable;
};

export function serviceUnavailableError(): InfrastructureError {
  return { type: INFRASTRUCTURE_ERROR.serviceUnavailable };
}

export type ApiErrorBody = {
  error: string;
  message: string;
  details?: Record<string, string>;
};

export function toApiErrorBody({
  error,
  message,
  details,
}: ApiErrorBody): ApiErrorBody {
  return { error, message, ...(details ? { details } : {}) };
}
