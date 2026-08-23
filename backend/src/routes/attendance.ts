import { Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma.js';
import { config } from '../config/index.js';
import { authenticate, requireStudent } from '../middleware/auth.js';
import { ApiError } from '../middleware/errorHandler.js';

const router = Router();

// ============================================
// VALIDATION
// ============================================
const scanSchema = z.object({
  scannedIdentifier: z.string().min(1, 'Scanned identifier is required').max(50),
});

/**
 * Get current server time in college timezone
 */
function getCollegeTime(): { hour: number; dateStr: string; now: Date } {
  const now = new Date();
  const options: Intl.DateTimeFormatOptions = {
    timeZone: config.collegeTimezone,
    hour: 'numeric',
    hour12: false,
  };
  const hour = parseInt(new Intl.DateTimeFormat('en-US', options).format(now), 10);

  const dateOptions: Intl.DateTimeFormatOptions = {
    timeZone: config.collegeTimezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  };
  const parts = new Intl.DateTimeFormat('en-CA', dateOptions).format(now); // YYYY-MM-DD
  return { hour, dateStr: parts, now };
}

// ============================================
// POST /api/v1/attendance/scan
// ============================================
router.post('/scan', authenticate, requireStudent, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { scannedIdentifier } = scanSchema.parse(req.body);
    const userId = req.user!.id;
    const userRollNumber = req.user!.rollNumber;

    // SECURITY: Verify the scanned ID belongs to the authenticated user
    if (scannedIdentifier.toUpperCase() !== userRollNumber?.toUpperCase()) {
      // Audit log - failed attempt (wrong ID)
      await prisma.attendanceAuditLog.create({
        data: {
          userId,
          action: 'SCAN_FAILED',
          result: 'FAILED',
          scannedIdentifier,
          deviceInfo: req.headers['user-agent'] || null,
          failureReason: 'SCANNED_ID_DOES_NOT_MATCH_AUTHENTICATED_USER',
        },
      });

      throw new ApiError(403, 'This ID card does not belong to your account.');
    }

    // SECURITY: Validate time window using SERVER time only
    const { hour, dateStr, now } = getCollegeTime();

    if (hour < config.attendanceStartHour || hour >= config.attendanceEndHour) {
      // Audit log - failed attempt (time window)
      await prisma.attendanceAuditLog.create({
        data: {
          userId,
          action: 'SCAN_FAILED',
          result: 'FAILED',
          scannedIdentifier,
          deviceInfo: req.headers['user-agent'] || null,
          failureReason: `OUTSIDE_TIME_WINDOW_HOUR_${hour}`,
        },
      });

      throw new ApiError(403, `Attendance is available only between ${config.attendanceStartHour}:00 AM and ${config.attendanceEndHour > 12 ? config.attendanceEndHour - 12 : config.attendanceEndHour}:00 PM.`);
    }

    // SECURITY: Check for duplicate attendance (DB level unique constraint also enforces this)
    const existingRecord = await prisma.attendanceRecord.findUnique({
      where: {
        userId_attendanceDate: {
          userId,
          attendanceDate: dateStr,
        },
      },
    });

    if (existingRecord) {
      // Audit log - duplicate attempt
      await prisma.attendanceAuditLog.create({
        data: {
          userId,
          action: 'SCAN_FAILED',
          result: 'FAILED',
          scannedIdentifier,
          deviceInfo: req.headers['user-agent'] || null,
          failureReason: 'DUPLICATE_ATTENDANCE',
        },
      });

      throw new ApiError(409, 'Attendance has already been recorded for today.');
    }

    // Create attendance record
    const record = await prisma.attendanceRecord.create({
      data: {
        userId,
        attendanceDate: dateStr,
        scannedIdentifier,
        deviceInfo: req.headers['user-agent'] || null,
        status: 'PRESENT',
      },
    });

    // Audit log - success
    await prisma.attendanceAuditLog.create({
      data: {
        userId,
        attendanceId: record.id,
        action: 'SCAN_SUCCESS',
        result: 'SUCCESS',
        scannedIdentifier,
        deviceInfo: req.headers['user-agent'] || null,
      },
    });

    res.json({
      message: 'Attendance marked successfully!',
      attendance: {
        date: dateStr,
        time: now.toISOString(),
        status: 'PRESENT',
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
// GET /api/v1/attendance/history
// ============================================
router.get('/history', authenticate, requireStudent, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string) || 30));

    const [records, total] = await Promise.all([
      prisma.attendanceRecord.findMany({
        where: { userId: req.user!.id },
        orderBy: { attendanceDate: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.attendanceRecord.count({
        where: { userId: req.user!.id },
      }),
    ]);

    res.json({
      attendance: records,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// GET /api/v1/attendance/stats
// ============================================
router.get('/stats', authenticate, requireStudent, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { dateStr } = getCollegeTime();

    const totalPresent = await prisma.attendanceRecord.count({
      where: { userId: req.user!.id },
    });

    // Check if attended today
    const todayRecord = await prisma.attendanceRecord.findUnique({
      where: {
        userId_attendanceDate: {
          userId: req.user!.id,
          attendanceDate: dateStr,
        },
      },
    });

    // Get recent 7 days
    const recent = await prisma.attendanceRecord.findMany({
      where: { userId: req.user!.id },
      orderBy: { attendanceDate: 'desc' },
      take: 7,
    });

    res.json({
      stats: {
        totalPresent,
        attendedToday: !!todayRecord,
        todayDate: dateStr,
        recentAttendance: recent,
      },
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// GET /api/v1/attendance/status
// ============================================
router.get('/status', authenticate, requireStudent, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { hour, dateStr } = getCollegeTime();

    const todayRecord = await prisma.attendanceRecord.findUnique({
      where: {
        userId_attendanceDate: {
          userId: req.user!.id,
          attendanceDate: dateStr,
        },
      },
    });

    const isWithinWindow = hour >= config.attendanceStartHour && hour < config.attendanceEndHour;

    res.json({
      attendedToday: !!todayRecord,
      isWithinWindow,
      attendanceWindow: {
        start: `${config.attendanceStartHour}:00`,
        end: `${config.attendanceEndHour}:00`,
        timezone: config.collegeTimezone,
      },
      currentDate: dateStr,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
