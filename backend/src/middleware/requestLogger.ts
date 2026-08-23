import type { Request, Response, NextFunction } from 'express';

export function requestLogger(req: Request, _res: Response, next: NextFunction): void {
  const timestamp = new Date().toISOString();
  const method = req.method;
  const url = req.originalUrl;

  // Skip logging for health checks and static files
  if (url === '/health' || url.startsWith('/uploads/')) {
    next();
    return;
  }

  console.log(`[${timestamp}] ${method} ${url}`);
  next();
}
