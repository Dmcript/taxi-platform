import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import { type ApiError, AppException, ErrorCode } from '../errors';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let body: ApiError = {
      code: ErrorCode.INTERNAL_ERROR,
      message: 'Internal server error',
    };

    if (exception instanceof AppException) {
      status = exception.status;
      body = exception.details
        ? { code: exception.code, message: exception.message, details: exception.details }
        : { code: exception.code, message: exception.message };
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'string') {
        body = { code: mapHttpStatus(status), message: res };
      } else if (isRecord(res)) {
        const { message, error, statusCode, ...rest } = res;
        body = {
          code: mapHttpStatus(typeof statusCode === 'number' ? statusCode : status),
          message: Array.isArray(message)
            ? message.join('; ')
            : String(message ?? error ?? 'Request failed'),
          ...(Object.keys(rest).length > 0 ? { details: rest as Record<string, unknown> } : {}),
        };
      }
    } else if (exception instanceof Error) {
      this.logger.error(
        { err: { name: exception.name, message: exception.message, stack: exception.stack } },
        'Unhandled exception',
      );
    }

    response.status(status).json(body);
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function mapHttpStatus(status: number): string {
  switch (status) {
    case HttpStatus.BAD_REQUEST:
      return ErrorCode.VALIDATION_ERROR;
    case HttpStatus.UNAUTHORIZED:
      return ErrorCode.UNAUTHORIZED;
    case HttpStatus.FORBIDDEN:
      return ErrorCode.FORBIDDEN;
    case HttpStatus.NOT_FOUND:
      return ErrorCode.NOT_FOUND;
    case HttpStatus.CONFLICT:
      return ErrorCode.CONFLICT;
    case HttpStatus.TOO_MANY_REQUESTS:
      return ErrorCode.RATE_LIMITED;
    default:
      return ErrorCode.INTERNAL_ERROR;
  }
}
