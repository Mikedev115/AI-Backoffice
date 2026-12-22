export type ServiceErrorCode = 'BACKEND_REQUIRED' | 'VALIDATION_FAILED' | 'NOT_FOUND' | 'ABORTED';

export interface ServiceError {
  code: ServiceErrorCode;
  message: string;
  details?: string[];
}

export type Result<T> = { ok: true; value: T } | { ok: false; error: ServiceError };
