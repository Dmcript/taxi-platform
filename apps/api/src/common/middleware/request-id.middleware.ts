import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

declare global {
  namespace Express {
    interface Request {
      /** Correlation id attached by requestIdMiddleware / RequestIdInterceptor. */
      requestId?: string;
    }
  }
}

/** Express middleware: attaches a requestId to every request and echoes it in the response header. */
export function requestIdMiddleware(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers['x-request-id'];
  const id = (typeof header === 'string' && header.length > 0 ? header : randomUUID()).slice(0, 64);
  req.requestId = id;
  res.setHeader('x-request-id', id);
  next();
}
