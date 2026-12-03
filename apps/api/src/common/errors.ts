/** Machine-readable error codes used across the API. */
export enum ErrorCode {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  NOT_FOUND = 'NOT_FOUND',
  CONFLICT = 'CONFLICT',
  RATE_LIMITED = 'RATE_LIMITED',
  GEOZONE_OUTSIDE = 'GEOZONE_OUTSIDE',
  PAYMENT_FAILED = 'PAYMENT_FAILED',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
}

/** Payload returned by the global exception filter: { code, message, details? }. */
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export class AppException extends Error {
  readonly status: number;
  readonly code: ErrorCode;
  readonly details?: Record<string, unknown>;

  constructor(status: number, code: ErrorCode, message: string, details?: Record<string, unknown>) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export class ValidationAppException extends AppException {
  constructor(details: Record<string, unknown>) {
    super(400, ErrorCode.VALIDATION_ERROR, 'Validation failed', details);
  }
}

export class UnauthorizedAppException extends AppException {
  constructor(message = 'Unauthorized') {
    super(401, ErrorCode.UNAUTHORIZED, message);
  }
}

export class ForbiddenAppException extends AppException {
  constructor(message = 'Forbidden') {
    super(403, ErrorCode.FORBIDDEN, message);
  }
}

export class NotFoundAppException extends AppException {
  constructor(message = 'Resource not found') {
    super(404, ErrorCode.NOT_FOUND, message);
  }
}

export class ConflictAppException extends AppException {
  constructor(message: string, details?: Record<string, unknown>) {
    super(409, ErrorCode.CONFLICT, message, details);
  }
}
