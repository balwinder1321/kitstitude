import { Router, type Request, type Response, type NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { randomBytes } from 'crypto';
import argon2 from 'argon2';
import prisma from '../lib/prisma.js';
import { config } from '../config/index.js';
import { ApiError } from '../middleware/errorHandler.js';
import { authenticate } from '../middleware/auth.js';
import { sendActivationRequestNotification, sendActivationApprovedEmail, sendActivationRejectedEmail, sendPasswordResetEmail } from '../services/email.js';

const router = Router();

// Stricter rate limiting for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  message: { error: 'Too many attempts. Please try again later.' },
});

// ============================================
// VALIDATION SCHEMAS
// ============================================
const registerSchema = z.object({
  rollNumber: z.string().min(1, 'Roll number is required').max(20).trim(),
  email: z.string().email('Valid email is required').trim().toLowerCase(),
});

const activateSchema = z.object({
  token: z.string().min(1, 'Activation token is required'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be less than 128 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
});

const loginSchema = z.object({
  identifier: z.string().min(1, 'Email or roll number is required').trim(),
  password: z.string().min(1, 'Password is required'),
});

const resetRequestSchema = z.object({
  email: z.string().email('Valid email is required').trim().toLowerCase(),
});

const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
});

// ============================================
// POST /api/v1/auth/register / activation-request
// ============================================
router.post(['/register', '/activation-request'], authLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { rollNumber, email } = registerSchema.parse(req.body);
    const upperRoll = rollNumber.toUpperCase();
    const cleanEmail = email.toLowerCase();

    // 1. Verify college email domain
    const emailDomain = cleanEmail.split('@')[1];
    if (emailDomain !== config.collegeEmailDomain) {
      throw new ApiError(400, `Please use your official institutional email ending with @${config.collegeEmailDomain}.`);
    }

    // 2. Check college registry
    const registryEntry = await prisma.collegeRegistry.findFirst({
      where: {
        rollNumber: upperRoll,
      },
    });

    if (!registryEntry) {
      throw new ApiError(404, `Roll number ${upperRoll} was not found in the institution's official registry.`);
    }

    if (registryEntry.collegeEmail.toLowerCase() !== cleanEmail) {
      throw new ApiError(400, `The provided email does not match the official record for roll number ${upperRoll}.`);
    }

    // 3. Check if user already exists and is active
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { rollNumber: upperRoll },
          { email: cleanEmail },
        ],
      },
    });

    if (existingUser && existingUser.isActive && existingUser.passwordHash) {
      throw new ApiError(400, 'Your account has already been activated. Please sign in to the student portal.');
    }

    // 4. Check existing activation request status
    const existingRequest = await prisma.studentActivationRequest.findFirst({
      where: {
        OR: [
          { rollNumber: upperRoll },
          { email: cleanEmail },
        ],
      },
      orderBy: { requestedAt: 'desc' },
    });

    if (existingRequest && existingRequest.status === 'PENDING') {
      res.status(200).json({
        message: 'Your activation request is already under review by the administration.',
        request: {
          id: existingRequest.id,
          rollNumber: existingRequest.rollNumber,
          email: existingRequest.email,
          fullName: existingRequest.fullName || registryEntry.name,
          status: 'PENDING',
          requestedAt: existingRequest.requestedAt,
        },
      });
      return;
    }

    // 5. Create new activation request record (status: PENDING)
    const request = await prisma.studentActivationRequest.create({
      data: {
        rollNumber: upperRoll,
        email: cleanEmail,
        fullName: registryEntry.name,
        branch: registryEntry.branch,
        year: registryEntry.year,
        section: registryEntry.section,
        status: 'PENDING',
        requestedAt: new Date(),
        emailStatus: 'PENDING',
      },
    });

    // 6. Notify admin via automated email
    const adminEmail = (config as any).adminEmail || 'superadmin@kits.ac.in';
    sendActivationRequestNotification(adminEmail, {
      studentName: registryEntry.name || upperRoll,
      rollNumber: upperRoll,
      email: cleanEmail,
      branch: registryEntry.branch,
      year: registryEntry.year,
      requestedAt: request.requestedAt,
    }).catch((err) => console.error('[EMAIL] Failed to dispatch admin activation notification:', err));

    // 7. Audit log
    await prisma.auditLog.create({
      data: {
        action: 'ACTIVATION_REQUESTED',
        resource: 'ACTIVATION_REQUEST',
        resourceId: request.id,
        ipAddress: req.ip,
        result: 'SUCCESS',
        details: JSON.stringify({ rollNumber: upperRoll, email: cleanEmail }),
      },
    });

    res.status(201).json({
      message: 'Verification request submitted. Your request has been sent to the KITSitude administration team for approval.',
      request: {
        id: request.id,
        rollNumber: request.rollNumber,
        email: request.email,
        fullName: request.fullName,
        status: 'PENDING',
        requestedAt: request.requestedAt,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new ApiError(400, error.errors[0].message));
      return;
    }
    next(error);
  }
});

// ============================================
// GET /api/v1/auth/activation-status
// ============================================
router.get('/activation-status', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const rollNumber = (req.query.rollNumber as string)?.trim()?.toUpperCase();
    const email = (req.query.email as string)?.trim()?.toLowerCase();

    if (!rollNumber && !email) {
      throw new ApiError(400, 'Roll number or email parameter is required.');
    }

    const whereOr: any[] = [];
    if (rollNumber) whereOr.push({ rollNumber });
    if (email) whereOr.push({ email });

    const request = await prisma.studentActivationRequest.findFirst({
      where: { OR: whereOr },
      orderBy: { requestedAt: 'desc' },
    });

    if (!request) {
      res.json({ status: 'NOT_FOUND', request: null });
      return;
    }

    res.json({
      status: request.status,
      request: {
        id: request.id,
        rollNumber: request.rollNumber,
        email: request.email,
        fullName: request.fullName,
        branch: request.branch,
        year: request.year,
        status: request.status,
        requestedAt: request.requestedAt,
        reviewedAt: request.reviewedAt,
        rejectionReason: request.rejectionReason,
      },
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// GET /api/v1/auth/activate/:token
// ============================================
router.get('/activate/:token', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.params.token as string;

    const activationToken = await prisma.activationToken.findUnique({
      where: { token },
      include: {
        user: {
          include: { profile: true },
        },
      },
    });

    if (!activationToken || activationToken.isUsed) {
      throw new ApiError(400, 'This activation link is invalid or has already been used.');
    }

    if (new Date() > activationToken.expiresAt) {
      throw new ApiError(400, 'This activation link has expired. Please contact the administrator or request a new activation email.');
    }

    res.json({
      valid: true,
      student: {
        fullName: activationToken.user?.profile?.fullName || 'Student',
        rollNumber: activationToken.user?.rollNumber,
        email: activationToken.user?.email,
      },
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// POST /api/v1/auth/activate
// ============================================
router.post('/activate', authLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token, password } = activateSchema.parse(req.body);

    // Find valid token
    const activationToken = await prisma.activationToken.findUnique({
      where: { token },
      include: {
        user: {
          include: { profile: true },
        },
      },
    });

    if (!activationToken || activationToken.isUsed || new Date() > activationToken.expiresAt) {
      throw new ApiError(400, 'Invalid or expired activation link. Please contact administration.');
    }

    // Hash password with Argon2id
    const passwordHash = await argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 4,
    });

    // Activate account and set password
    await prisma.$transaction([
      prisma.user.update({
        where: { id: activationToken.userId },
        data: {
          passwordHash,
          isActive: true,
          isEmailVerified: true,
          mustChangePassword: false,
        },
      }),
      prisma.activationToken.update({
        where: { id: activationToken.id },
        data: { isUsed: true },
      }),
    ]);

    // Audit log
    await prisma.auditLog.create({
      data: {
        actorId: activationToken.userId,
        action: 'ACTIVATION_COMPLETED',
        resource: 'USER',
        resourceId: activationToken.userId,
        ipAddress: req.ip,
        result: 'SUCCESS',
      },
    });

    res.json({
      message: 'Account activated successfully! You can now sign in with your credentials.',
      student: {
        rollNumber: activationToken.user?.rollNumber,
        email: activationToken.user?.email,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new ApiError(400, error.errors[0].message));
      return;
    }
    next(error);
  }
});

// ============================================
// POST /api/v1/auth/login
// ============================================
router.post('/login', authLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { identifier, password } = loginSchema.parse(req.body);

    // Find user by email or roll number
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: identifier.toLowerCase() },
          { rollNumber: identifier.toUpperCase() },
        ],
      },
    });

    // Generic error for all failure cases
    const genericError = 'Invalid credentials. Please check your email/roll number and password.';

    if (!user) {
      throw new ApiError(401, genericError);
    }

    // Check if account is locked
    if (user.lockedUntil && new Date() < user.lockedUntil) {
      const minutesLeft = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000);
      throw new ApiError(429, `Account is temporarily locked. Please try again in ${minutesLeft} minutes.`);
    }

    // Check if account is active
    if (!user.isActive) {
      throw new ApiError(401, genericError);
    }

    // Verify password
    if (!user.passwordHash) {
      throw new ApiError(401, genericError);
    }

    const isValidPassword = await argon2.verify(user.passwordHash, password);

    if (!isValidPassword) {
      // Increment failed attempts
      const failedAttempts = user.failedLoginAttempts + 1;
      const updateData: any = { failedLoginAttempts: failedAttempts };

      if (failedAttempts >= config.loginMaxAttempts) {
        updateData.lockedUntil = new Date(Date.now() + config.loginLockoutMinutes * 60 * 1000);
      }

      await prisma.user.update({
        where: { id: user.id },
        data: updateData,
      });

      // Audit log
      await prisma.auditLog.create({
        data: {
          actorId: user.id,
          action: 'LOGIN_FAILED',
          resource: 'SESSION',
          ipAddress: req.ip,
          result: 'FAILED',
          details: JSON.stringify({ failedAttempts }),
        },
      });

      throw new ApiError(401, genericError);
    }

    // Reset failed attempts on successful login
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
      },
    });

    // Create session
    const sessionToken = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    await prisma.session.create({
      data: {
        userId: user.id,
        sessionToken,
        ipAddress: req.ip || null,
        userAgent: req.headers['user-agent'] || null,
        expiresAt,
      },
    });

    // Set HttpOnly cookie
    res.cookie('session_token', sessionToken, {
      httpOnly: true,
      secure: config.isProduction,
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000,
      path: '/',
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: 'LOGIN_SUCCESS',
        resource: 'SESSION',
        ipAddress: req.ip,
        result: 'SUCCESS',
      },
    });

    res.json({
      message: 'Login successful.',
      user: {
        id: user.id,
        email: user.email,
        rollNumber: user.rollNumber,
        role: user.role,
        mustChangePassword: user.mustChangePassword,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new ApiError(400, error.errors[0].message));
      return;
    }
    next(error);
  }
});

// ============================================
// POST /api/v1/auth/logout
// ============================================
router.post('/logout', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const sessionToken = req.cookies?.session_token;

    if (sessionToken) {
      await prisma.session.deleteMany({
        where: { sessionToken },
      });
    }

    // Clear cookie
    res.clearCookie('session_token', {
      httpOnly: true,
      secure: config.isProduction,
      sameSite: 'strict',
      path: '/',
    });

    // Audit log
    if (req.user) {
      await prisma.auditLog.create({
        data: {
          actorId: req.user.id,
          action: 'LOGOUT',
          resource: 'SESSION',
          ipAddress: req.ip,
          result: 'SUCCESS',
        },
      });
    }

    res.json({ message: 'Logged out successfully.' });
  } catch (error) {
    next(error);
  }
});

// ============================================
// GET /api/v1/auth/me - Get current user
// ============================================
router.get('/me', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { profile: true },
    });

    if (!user) {
      throw new ApiError(404, 'User not found.');
    }

    res.json({
      user: {
        id: user.id,
        email: user.email,
        rollNumber: user.rollNumber,
        role: user.role,
        isActive: user.isActive,
        mustChangePassword: user.mustChangePassword,
        profile: user.profile ? {
          fullName: user.profile.fullName,
          phone: user.profile.phone,
          branch: user.profile.branch,
          year: user.profile.year,
          section: user.profile.section,
          githubUrl: user.profile.githubUrl,
          linkedinUrl: user.profile.linkedinUrl,
          description: user.profile.description,
          skills: user.profile.skills ? JSON.parse(user.profile.skills) : [],
          photoPath: user.profile.photoPath,
          resumePath: user.profile.resumePath,
          profileCompletion: user.profile.profileCompletion,
        } : null,
      },
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// POST /api/v1/auth/forgot-password
// ============================================
router.post('/forgot-password', authLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email } = resetRequestSchema.parse(req.body);

    // Always return success to prevent enumeration
    const genericResponse = {
      message: 'If an account with that email exists, you will receive a password reset link.',
    };

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      res.json(genericResponse);
      return;
    }

    // Invalidate existing reset tokens
    await prisma.passwordResetToken.updateMany({
      where: { userId: user.id, isUsed: false },
      data: { isUsed: true },
    });

    // Generate reset token
    const tokenValue = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 1 * 60 * 60 * 1000); // 1 hour

    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        token: tokenValue,
        expiresAt,
      },
    });

    await sendPasswordResetEmail(email, tokenValue);

    res.json(genericResponse);
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new ApiError(400, error.errors[0].message));
      return;
    }
    next(error);
  }
});

// ============================================
// POST /api/v1/auth/reset-password
// ============================================
router.post('/reset-password', authLimiter, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token, password } = resetPasswordSchema.parse(req.body);

    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { token },
    });

    if (!resetToken || resetToken.isUsed || new Date() > resetToken.expiresAt) {
      throw new ApiError(400, 'Invalid or expired reset link. Please request a new one.');
    }

    const passwordHash = await argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 4,
    });

    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetToken.userId },
        data: {
          passwordHash,
          failedLoginAttempts: 0,
          lockedUntil: null,
        },
      }),
      prisma.passwordResetToken.update({
        where: { id: resetToken.id },
        data: { isUsed: true },
      }),
      // Invalidate all sessions for security
      prisma.session.deleteMany({
        where: { userId: resetToken.userId },
      }),
    ]);

    res.json({ message: 'Password reset successfully. Please log in with your new password.' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new ApiError(400, error.errors[0].message));
      return;
    }
    next(error);
  }
});

export default router;
