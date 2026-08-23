import type { Request, Response, NextFunction } from 'express';

interface AppError extends Error {
  statusCode?: number;
  isOperational?: boolean;
}

export function errorHandler(
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const statusCode = err.statusCode || 500;
  const isProduction = process.env.NODE_ENV === 'production';

  // Log error for debugging
  console.error(`[ERROR] ${err.message}`, {
    statusCode,
    stack: isProduction ? undefined : err.stack,
    timestamp: new Date().toISOString(),
  });

  // Never expose internal error details to clients
  if (statusCode === 500 && isProduction) {
    res.status(500).json({
      error: 'An unexpected error occurred. Please try again later.',
    });
    return;
  }

  res.status(statusCode).json({
    error: err.message || 'An unexpected error occurred.',
    ...(isProduction ? {} : { stack: err.stack }),
  });
}

// Helper to create operational errors
export class ApiError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}
