import type { Request, Response, NextFunction } from 'express';
import { logger } from '../lib/logger';

export interface AppError extends Error {
  statusCode?: number;
  code?: string;
}

export function errorHandler(
  err: AppError,
  req: Request & { requestId?: string },
  res: Response,
  _next: NextFunction
) {
  const status  = err.statusCode ?? 500;
  const code    = err.code ?? (status === 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR');
  const message = status === 500 ? 'Internal server error' : err.message;

  if (status === 500) {
    logger.error('server.error', 'Unhandled error', {
      request_id: req.requestId,
      error: err,
    });
  }

  res.status(status).json({
    error: { code, message },
    meta: { request_id: req.requestId },
  });
}
