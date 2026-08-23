import { config as dotenvConfig } from 'dotenv';
import { resolve } from 'path';

// Load .env from project root
dotenvConfig({ path: resolve(__dirname, '../../.env') });

export const config = {
  // General
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '5000', 10),
  isProduction: process.env.NODE_ENV === 'production',

  // Session
  sessionSecret: process.env.SESSION_SECRET || 'dev-secret-change-in-production',

  // College
  collegeName: process.env.COLLEGE_NAME || 'Kamala Institute of Technology and Science',
  collegeEmailDomain: process.env.COLLEGE_EMAIL_DOMAIN || 'kits.ac.in',
  collegeTimezone: process.env.COLLEGE_TIMEZONE || 'Asia/Kolkata',
  attendanceStartHour: parseInt(process.env.ATTENDANCE_START_HOUR || '8', 10),
  attendanceEndHour: parseInt(process.env.ATTENDANCE_END_HOUR || '18', 10),

  // Email
  smtp: {
    host: process.env.SMTP_HOST || 'smtp.ethereal.email',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.EMAIL_FROM || 'KITStitude <noreply@kits.ac.in>',
  },

  // File Upload
  uploadDir: process.env.UPLOAD_DIR ? resolve(process.env.UPLOAD_DIR) : resolve(__dirname, '../../uploads'),
  maxFileSizeMb: parseInt(process.env.MAX_FILE_SIZE_MB || '5', 10),
  allowedImageTypes: (process.env.ALLOWED_IMAGE_TYPES || 'image/jpeg,image/png,image/webp').split(','),
  allowedResumeTypes: (process.env.ALLOWED_RESUME_TYPES || 'application/pdf').split(','),

  // Security
  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
  rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  loginMaxAttempts: parseInt(process.env.LOGIN_MAX_ATTEMPTS || '5', 10),
  loginLockoutMinutes: parseInt(process.env.LOGIN_LOCKOUT_MINUTES || '30', 10),
  activationTokenExpiryHours: parseInt(process.env.ACTIVATION_TOKEN_EXPIRY_HOURS || '24', 10),

  // Frontend
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
} as const;
