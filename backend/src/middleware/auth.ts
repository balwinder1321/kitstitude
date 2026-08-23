import type { Request, Response, NextFunction } from 'express';
import prisma from '../lib/prisma.js';
import { ApiError } from './errorHandler.js';

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        rollNumber: string | null;
        role: string;
        isActive: boolean;
      };
    }
  }
}

/**
 * Authenticate request using session token from HttpOnly cookie
 */
export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const sessionToken = req.cookies?.session_token;

    if (!sessionToken) {
      throw new ApiError(401, 'Authentication required. Please log in.');
    }

    // Find valid session
    const session = await prisma.session.findUnique({
      where: { sessionToken },
      include: { user: true },
    });

    if (!session) {
      throw new ApiError(401, 'Invalid session. Please log in again.');
    }

    if (new Date() > session.expiresAt) {
      // Clean up expired session
      await prisma.session.delete({ where: { id: session.id } });
      throw new ApiError(401, 'Session expired. Please log in again.');
    }

    if (!session.user.isActive) {
      throw new ApiError(403, 'Account is deactivated. Please contact support.');
    }

    // Attach user to request
    req.user = {
      id: session.user.id,
      email: session.user.email,
      rollNumber: session.user.rollNumber,
      role: session.user.role,
      isActive: session.user.isActive,
    };

    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Require specific roles
 */
export function requireRole(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ApiError(401, 'Authentication required.'));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new ApiError(403, 'You do not have permission to access this resource.'));
      return;
    }

    next();
  };
}

/**
 * Require student role
 */
export const requireStudent = requireRole('STUDENT');

/**
 * Require any admin role
 */
export const requireAdmin = requireRole('SUPER_ADMIN', 'ACADEMIC_ADMIN', 'ATTENDANCE_ADMIN');

/**
 * Require super admin role
 */
export const requireSuperAdmin = requireRole('SUPER_ADMIN');
