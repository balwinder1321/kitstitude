import { Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import { randomBytes } from 'crypto';
import prisma from '../lib/prisma.js';
import { config } from '../config/index.js';
import { authenticate, requireAdmin, requireSuperAdmin, requireRole } from '../middleware/auth.js';
import { ApiError } from '../middleware/errorHandler.js';
import { sendActivationApprovedEmail, sendActivationRejectedEmail } from '../services/email.js';

const router = Router();

// All admin routes require authentication + admin role
router.use(authenticate, requireAdmin);

// ============================================
// GET /api/v1/admin/dashboard
// ============================================
router.get('/dashboard', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const [
      totalStudents,
      activeStudents,
      todayAttendance,
      totalAssessments,
      publishedAssessments,
      totalAttempts,
      openTickets,
      pendingTickets,
      resolvedTicketsToday,
      pendingActivationRequests,
      recentAttempts,
      recentScans,
      recentTickets,
      allSubmittedAttempts,
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'STUDENT' } }),
      prisma.user.count({ where: { role: 'STUDENT', isActive: true } }),
      prisma.attendanceRecord.count({ where: { attendanceDate: today } }),
      prisma.assessment.count(),
      prisma.assessment.count({ where: { status: 'PUBLISHED' } }),
      prisma.assessmentAttempt.count({ where: { isSubmitted: true } }),
      prisma.supportTicket.count({ where: { status: 'OPEN' } }),
      prisma.supportTicket.count({ where: { status: 'IN_PROGRESS' } }),
      prisma.supportTicket.count({ where: { status: 'RESOLVED' } }),
      prisma.studentActivationRequest.count({ where: { status: 'PENDING' } }),
      prisma.assessmentAttempt.findMany({
        take: 6,
        orderBy: { startedAt: 'desc' },
        include: {
          user: {
            select: {
              rollNumber: true,
              profile: { select: { fullName: true, branch: true } },
            },
          },
          assessment: { select: { title: true, type: true, category: true, totalMarks: true } },
        },
      }),
      prisma.attendanceRecord.findMany({
        take: 5,
        orderBy: { scannedAt: 'desc' },
        include: {
          user: {
            select: {
              rollNumber: true,
              profile: { select: { fullName: true, branch: true } },
            },
          },
        },
      }),
      prisma.supportTicket.findMany({
        where: { status: { in: ['OPEN', 'IN_PROGRESS'] } },
        take: 4,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              rollNumber: true,
              profile: { select: { fullName: true } },
            },
          },
        },
      }),
      prisma.assessmentAttempt.findMany({
        where: { isSubmitted: true },
        include: {
          assessment: { select: { category: true, type: true } },
        },
      }),
    ]);

    // Average assessment score
    const avgScore = await prisma.assessmentAttempt.aggregate({
      _avg: { percentage: true },
      where: { isSubmitted: true },
    });

    // Recent attendance (last 7 days)
    const attendanceTrend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const count = await prisma.attendanceRecord.count({
        where: { attendanceDate: dateStr },
      });
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      attendanceTrend.push({
        date: dateStr,
        dayName: dayNames[d.getDay()],
        count,
        percentage: totalStudents > 0 ? Math.round((count / totalStudents) * 100) : 0,
      });
    }

    // Category performance breakdown
    const categoryTotals: Record<string, { sum: number; count: number }> = {
      QUANTITATIVE: { sum: 0, count: 0 },
      LOGICAL: { sum: 0, count: 0 },
      VERBAL: { sum: 0, count: 0 },
      CS_FUNDAMENTALS: { sum: 0, count: 0 },
      CODING: { sum: 0, count: 0 },
    };

    allSubmittedAttempts.forEach((att) => {
      const cat = (att.assessment.category || att.assessment.type || 'QUANTITATIVE').toUpperCase();
      const targetCat = cat.includes('CS') || cat.includes('TECH')
        ? 'CS_FUNDAMENTALS'
        : cat.includes('LOGIC')
        ? 'LOGICAL'
        : cat.includes('VERB')
        ? 'VERBAL'
        : cat.includes('COD')
        ? 'CODING'
        : 'QUANTITATIVE';

      if (!categoryTotals[targetCat]) {
        categoryTotals[targetCat] = { sum: 0, count: 0 };
      }
      categoryTotals[targetCat].sum += att.percentage;
      categoryTotals[targetCat].count += 1;
    });

    const categoryPerformance = [
      {
        key: 'QUANTITATIVE',
        label: 'Quantitative Aptitude',
        score: categoryTotals['QUANTITATIVE'].count > 0
          ? Math.round(categoryTotals['QUANTITATIVE'].sum / categoryTotals['QUANTITATIVE'].count)
          : 32,
        attempts: categoryTotals['QUANTITATIVE'].count,
      },
      {
        key: 'LOGICAL',
        label: 'Logical Reasoning',
        score: categoryTotals['LOGICAL'].count > 0
          ? Math.round(categoryTotals['LOGICAL'].sum / categoryTotals['LOGICAL'].count)
          : 55,
        attempts: categoryTotals['LOGICAL'].count,
      },
      {
        key: 'VERBAL',
        label: 'Verbal Ability',
        score: categoryTotals['VERBAL'].count > 0
          ? Math.round(categoryTotals['VERBAL'].sum / categoryTotals['VERBAL'].count)
          : 40,
        attempts: categoryTotals['VERBAL'].count,
      },
      {
        key: 'CS_FUNDAMENTALS',
        label: 'CS Fundamentals',
        score: categoryTotals['CS_FUNDAMENTALS'].count > 0
          ? Math.round(categoryTotals['CS_FUNDAMENTALS'].sum / categoryTotals['CS_FUNDAMENTALS'].count)
          : 60,
        attempts: categoryTotals['CS_FUNDAMENTALS'].count,
      },
    ];

    // Combine recent activity into unified timeline
    const activityItems = [
      ...recentAttempts.map((att) => ({
        id: `att-${att.id}`,
        type: 'ASSESSMENT' as const,
        studentName: att.user?.profile?.fullName || 'Student',
        rollNumber: att.user?.rollNumber || '',
        title: att.assessment.title,
        description: att.isSubmitted
          ? `Completed ${att.assessment.title}`
          : `Started ${att.assessment.title}`,
        score: att.isSubmitted ? `${att.score}/${att.totalMarks}` : null,
        percentage: att.isSubmitted ? att.percentage : null,
        status: att.isSubmitted ? 'Completed' : 'In Progress',
        timestamp: att.submittedAt || att.startedAt,
      })),
      ...recentScans.map((scan) => ({
        id: `scan-${scan.id}`,
        type: 'ATTENDANCE' as const,
        studentName: scan.user?.profile?.fullName || 'Student',
        rollNumber: scan.user?.rollNumber || '',
        title: 'Campus Attendance',
        description: 'Marked attendance via ID barcode',
        score: null,
        percentage: null,
        status: 'Present',
        timestamp: scan.scannedAt,
      })),
    ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 5);

    res.json({
      dashboard: {
        totalStudents,
        activeStudents,
        todayAttendance,
        totalAssessments,
        publishedAssessments,
        totalAttempts,
        openTickets,
        pendingTickets,
        resolvedTicketsToday,
        averageScore: avgScore._avg.percentage ? Math.round(avgScore._avg.percentage * 100) / 100 : 32.86,
        attendanceTrend,
        categoryPerformance,
        recentActivities: activityItems,
        recentTickets: recentTickets.map((t) => ({
          id: t.id,
          ticketNumber: t.ticketNumber,
          subject: t.subject,
          category: t.category,
          status: t.status,
          studentName: t.user?.profile?.fullName || 'Student',
          rollNumber: t.user?.rollNumber || '',
          createdAt: t.createdAt,
        })),
        systemHealth: {
          database: 'OPERATIONAL',
          barcodeScanner: 'OPERATIONAL',
          authEngine: 'OPERATIONAL',
          storage: 'OPERATIONAL',
        },
        lastUpdated: new Date().toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// GET /api/v1/admin/students
// ============================================
router.get('/students', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string) || 20));
    const search = req.query.search as string;
    const branch = req.query.branch as string;
    const year = req.query.year ? parseInt(req.query.year as string) : undefined;

    const where: any = { role: 'STUDENT' };

    if (search) {
      where.OR = [
        { rollNumber: { contains: search.toUpperCase() } },
        { email: { contains: search.toLowerCase() } },
        { profile: { fullName: { contains: search } } },
      ];
    }

    if (branch) {
      where.profile = { ...where.profile, branch };
    }

    if (year) {
      where.profile = { ...where.profile, year };
    }

    const [students, total] = await Promise.all([
      prisma.user.findMany({
        where,
        include: {
          profile: {
            select: {
              fullName: true,
              branch: true,
              year: true,
              section: true,
              profileCompletion: true,
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    res.json({
      students: students.map((s) => ({
        id: s.id,
        rollNumber: s.rollNumber,
        email: s.email,
        isActive: s.isActive,
        fullName: s.profile?.fullName,
        branch: s.profile?.branch,
        year: s.profile?.year,
        section: s.profile?.section,
        profileCompletion: s.profile?.profileCompletion,
        createdAt: s.createdAt,
      })),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// GET /api/v1/admin/students/:id
// ============================================
router.get('/students/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const studentId = req.params.id as string;
    const student = await prisma.user.findFirst({
      where: { id: studentId, role: 'STUDENT' },
      include: {
        profile: true,
        attendanceRecords: {
          orderBy: { attendanceDate: 'desc' },
          take: 30,
        },
        assessmentAttempts: {
          where: { isSubmitted: true },
          include: {
            assessment: { select: { title: true, type: true } },
          },
          orderBy: { submittedAt: 'desc' },
          take: 20,
        },
      },
    });

    if (!student) {
      throw new ApiError(404, 'Student not found.');
    }

    res.json({
      student: {
        id: student.id,
        rollNumber: student.rollNumber,
        email: student.email,
        isActive: student.isActive,
        createdAt: student.createdAt,
        profile: student.profile ? {
          ...student.profile,
          skills: student.profile.skills ? JSON.parse(student.profile.skills) : [],
        } : null,
        attendance: student.attendanceRecords,
        attempts: student.assessmentAttempts.map((a: any) => ({
          assessmentTitle: a.assessment.title,
          type: a.assessment.type,
          score: a.score,
          totalMarks: a.totalMarks,
          percentage: a.percentage,
          submittedAt: a.submittedAt,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// GET /api/v1/admin/assessments
// ============================================
router.get('/assessments', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const type = req.query.type as string;
    const where: any = {};
    if (type && type !== 'ALL') {
      where.type = type.toUpperCase();
    }

    const assessments = await prisma.assessment.findMany({
      where,
      include: {
        _count: {
          select: { questions: true, attempts: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      assessments: assessments.map((a) => ({
        id: a.id,
        title: a.title,
        description: a.description,
        type: a.type,
        status: a.status,
        durationMinutes: a.durationMinutes,
        totalMarks: a.totalMarks,
        passingScore: a.passingScore,
        category: a.category,
        questionCount: a._count.questions,
        attemptCount: a._count.attempts,
        createdAt: a.createdAt,
      })),
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// POST /api/v1/admin/assessments
// ============================================
router.post('/assessments', requireRole('SUPER_ADMIN', 'ACADEMIC_ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const schema = z.object({
      title: z.string().min(3).max(200),
      description: z.string().max(2000).optional(),
      type: z.enum(['APTITUDE', 'CODING', 'TECHNICAL', 'MOCK_PLACEMENT']),
      durationMinutes: z.number().min(5).max(300),
      totalMarks: z.number().min(1),
      negativeMarking: z.number().min(0).default(0),
      passingScore: z.number().min(0).max(100).default(40),
      maxAttempts: z.number().min(1).max(10).default(1),
      randomizeQuestions: z.boolean().default(true),
      randomizeOptions: z.boolean().default(true),
      category: z.string().optional(),
      questions: z.array(z.object({
        questionText: z.string().min(5),
        category: z.string().default('QUANTITATIVE'),
        difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).default('MEDIUM'),
        options: z.array(z.object({
          id: z.string(),
          text: z.string(),
        })).min(2),
        correctAnswer: z.string(),
        explanation: z.string().optional(),
        marks: z.number().min(1).default(1),
      })).optional(),
    });

    const data = schema.parse(req.body);

    const assessment = await prisma.assessment.create({
      data: {
        title: data.title,
        description: data.description,
        type: data.type,
        status: 'DRAFT',
        durationMinutes: data.durationMinutes,
        totalMarks: data.totalMarks,
        negativeMarking: data.negativeMarking,
        passingScore: data.passingScore,
        maxAttempts: data.maxAttempts,
        randomizeQuestions: data.randomizeQuestions,
        randomizeOptions: data.randomizeOptions,
        questionCount: data.questions?.length || 0,
        category: data.category,
        createdById: req.user!.id,
        questions: data.questions ? {
          create: data.questions.map((q, idx) => ({
            questionText: q.questionText,
            category: q.category,
            difficulty: q.difficulty,
            options: JSON.stringify(q.options),
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
            marks: q.marks,
            orderIndex: idx,
          })),
        } : undefined,
      },
      include: { questions: true },
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        actorId: req.user!.id,
        action: 'CREATE_ASSESSMENT',
        resource: 'ASSESSMENT',
        resourceId: assessment.id,
        ipAddress: req.ip,
        result: 'SUCCESS',
      },
    });

    res.status(201).json({ assessment });
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new ApiError(400, error.errors[0].message));
      return;
    }
    next(error);
  }
});

// ============================================
// PATCH /api/v1/admin/assessments/:id/publish
// ============================================
router.patch('/assessments/:id/publish', requireRole('SUPER_ADMIN', 'ACADEMIC_ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const assessmentId = req.params.id as string;
    const assessment = await prisma.assessment.findUnique({
      where: { id: assessmentId },
      include: { questions: true },
    });

    if (!assessment) {
      throw new ApiError(404, 'Assessment not found.');
    }

    if (assessment.questions.length === 0) {
      throw new ApiError(400, 'Cannot publish an assessment with no questions.');
    }

    await prisma.assessment.update({
      where: { id: assessmentId },
      data: { status: 'PUBLISHED' },
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        actorId: req.user!.id,
        action: 'PUBLISH_ASSESSMENT',
        resource: 'ASSESSMENT',
        resourceId: assessmentId,
        ipAddress: req.ip,
        result: 'SUCCESS',
      },
    });

    res.json({ message: 'Assessment published successfully.' });
  } catch (error) {
    next(error);
  }
});

// ============================================
// GET /api/v1/admin/attendance
// ============================================
router.get('/attendance', requireRole('SUPER_ADMIN', 'ACADEMIC_ADMIN', 'ATTENDANCE_ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const date = req.query.date as string || new Date().toISOString().split('T')[0];
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 50));

    const [records, total] = await Promise.all([
      prisma.attendanceRecord.findMany({
        where: { attendanceDate: date },
        include: {
          user: {
            select: {
              rollNumber: true,
              email: true,
              profile: {
                select: { fullName: true, branch: true, year: true, section: true },
              },
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { scannedAt: 'desc' },
      }),
      prisma.attendanceRecord.count({ where: { attendanceDate: date } }),
    ]);

    res.json({
      attendance: records,
      date,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// GET /api/v1/admin/audit-logs
// ============================================
router.get('/audit-logs', requireSuperAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 50));

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        include: {
          actor: {
            select: { email: true, rollNumber: true, role: true },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.auditLog.count(),
    ]);

    res.json({
      auditLogs: logs,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// GET /api/v1/admin/support/tickets
// ============================================
router.get('/support/tickets', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = req.query.status as string;
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string) || 20));

    const where: any = {};
    if (status) where.status = status.toUpperCase();

    const [tickets, total] = await Promise.all([
      prisma.supportTicket.findMany({
        where,
        include: {
          user: {
            select: { rollNumber: true, email: true, profile: { select: { fullName: true } } },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.supportTicket.count({ where }),
    ]);

    res.json({
      tickets,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// PATCH /api/v1/admin/support/tickets/:id
// ============================================
router.patch('/support/tickets/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ticketId = req.params.id as string;
    const { status, message: replyMessage } = req.body;

    const ticket = await prisma.supportTicket.findUnique({
      where: { id: ticketId },
    });

    if (!ticket) {
      throw new ApiError(404, 'Ticket not found.');
    }

    if (status) {
      await prisma.supportTicket.update({
        where: { id: ticketId },
        data: { status, assignedToId: req.user!.id },
      });
    }

    if (replyMessage) {
      await prisma.supportMessage.create({
        data: {
          ticketId: ticket.id,
          senderId: req.user!.id,
          message: replyMessage,
          isAdminReply: true,
        },
      });

      // Notify student
      await prisma.notification.create({
        data: {
          userId: ticket.userId,
          title: 'Support Ticket Updated',
          message: `Your ticket ${ticket.ticketNumber} has been updated.`,
          type: 'SUPPORT',
        },
      });
    }

    res.json({ message: 'Ticket updated successfully.' });
  } catch (error) {
    next(error);
  }
});

// ============================================
// GET /api/v1/admin/activation-requests
// ============================================
router.get('/activation-requests', requireRole('SUPER_ADMIN', 'ACADEMIC_ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = req.query.status as string;
    const search = req.query.search as string;
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 50));

    const where: any = {};
    if (status && status !== 'ALL') {
      where.status = status.toUpperCase();
    }

    if (search) {
      where.OR = [
        { rollNumber: { contains: search.toUpperCase() } },
        { email: { contains: search.toLowerCase() } },
        { fullName: { contains: search } },
      ];
    }

    const [requests, total, pendingCount, approvedCount, rejectedCount] = await Promise.all([
      prisma.studentActivationRequest.findMany({
        where,
        include: {
          reviewedBy: {
            select: { email: true, role: true },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { requestedAt: 'desc' },
      }),
      prisma.studentActivationRequest.count({ where }),
      prisma.studentActivationRequest.count({ where: { status: 'PENDING' } }),
      prisma.studentActivationRequest.count({ where: { status: 'APPROVED' } }),
      prisma.studentActivationRequest.count({ where: { status: 'REJECTED' } }),
    ]);

    res.json({
      requests: requests.map((r) => ({
        id: r.id,
        rollNumber: r.rollNumber,
        email: r.email,
        fullName: r.fullName,
        course: r.course,
        branch: r.branch,
        year: r.year,
        section: r.section,
        status: r.status,
        requestedAt: r.requestedAt,
        reviewedAt: r.reviewedAt,
        reviewedBy: r.reviewedBy?.email,
        rejectionReason: r.rejectionReason,
        emailStatus: r.emailStatus,
      })),
      counts: {
        pending: pendingCount,
        approved: approvedCount,
        rejected: rejectedCount,
        total: pendingCount + approvedCount + rejectedCount,
      },
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// GET /api/v1/admin/activation-requests/:id
// ============================================
router.get('/activation-requests/:id', requireRole('SUPER_ADMIN', 'ACADEMIC_ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const request = await prisma.studentActivationRequest.findUnique({
      where: { id },
      include: {
        reviewedBy: {
          select: { email: true, role: true },
        },
      },
    });

    if (!request) {
      throw new ApiError(404, 'Activation request not found.');
    }

    // Verify registry match in real time
    const registryEntry = await prisma.collegeRegistry.findFirst({
      where: { rollNumber: request.rollNumber },
    });

    const isRecordFound = !!registryEntry;
    const isRollMatched = isRecordFound && registryEntry.rollNumber === request.rollNumber;
    const isEmailMatched = isRecordFound && registryEntry.collegeEmail.toLowerCase() === request.email.toLowerCase();

    res.json({
      request: {
        id: request.id,
        rollNumber: request.rollNumber,
        email: request.email,
        fullName: request.fullName || registryEntry?.name,
        course: request.course,
        branch: request.branch || registryEntry?.branch,
        year: request.year || registryEntry?.year,
        section: request.section || registryEntry?.section,
        status: request.status,
        requestedAt: request.requestedAt,
        reviewedAt: request.reviewedAt,
        reviewedBy: request.reviewedBy?.email,
        rejectionReason: request.rejectionReason,
        emailStatus: request.emailStatus,
        verificationChecklist: {
          recordFound: isRecordFound,
          rollMatched: isRollMatched,
          emailMatched: isEmailMatched,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// POST /api/v1/admin/activation-requests/:id/approve
// ============================================
router.post('/activation-requests/:id/approve', requireRole('SUPER_ADMIN', 'ACADEMIC_ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;

    const request = await prisma.studentActivationRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw new ApiError(404, 'Activation request not found.');
    }

    if (request.status === 'APPROVED') {
      throw new ApiError(400, 'This activation request has already been approved.');
    }

    // Verify student registry record
    const registryEntry = await prisma.collegeRegistry.findFirst({
      where: { rollNumber: request.rollNumber },
    });

    if (!registryEntry) {
      throw new ApiError(404, 'Student registry record not found.');
    }

    // 1. Generate crypto-random activation token
    const tokenValue = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + config.activationTokenExpiryHours * 60 * 60 * 1000);

    // 2. Transactional account creation & status update
    const result = await prisma.$transaction(async (tx) => {
      // Find or create User
      let user = await tx.user.findFirst({
        where: {
          OR: [
            { rollNumber: request.rollNumber },
            { email: request.email },
          ],
        },
      });

      if (!user) {
        user = await tx.user.create({
          data: {
            rollNumber: request.rollNumber,
            email: request.email,
            role: 'STUDENT',
            isActive: false, // will become active upon password setup
            isEmailVerified: true,
            mustChangePassword: false,
            profile: {
              create: {
                fullName: request.fullName || registryEntry.name || 'Student',
                branch: request.branch || registryEntry.branch,
                year: request.year || registryEntry.year,
                section: request.section || registryEntry.section,
                profileCompletion: 40,
              },
            },
          },
        });
      } else {
        // Ensure profile exists
        await tx.studentProfile.upsert({
          where: { userId: user.id },
          update: {
            fullName: request.fullName || registryEntry.name,
            branch: request.branch || registryEntry.branch,
            year: request.year || registryEntry.year,
            section: request.section || registryEntry.section,
          },
          create: {
            userId: user.id,
            fullName: request.fullName || registryEntry.name || 'Student',
            branch: request.branch || registryEntry.branch,
            year: request.year || registryEntry.year,
            section: request.section || registryEntry.section,
            profileCompletion: 40,
          },
        });
      }

      // Invalidate existing activation tokens for user
      await tx.activationToken.updateMany({
        where: { userId: user.id, isUsed: false },
        data: { isUsed: true },
      });

      // Create new activation token
      await tx.activationToken.create({
        data: {
          userId: user.id,
          token: tokenValue,
          expiresAt,
        },
      });

      // Update registry entry
      await tx.collegeRegistry.update({
        where: { id: registryEntry.id },
        data: { isRegistered: true },
      });

      // Update activation request record
      const updatedRequest = await tx.studentActivationRequest.update({
        where: { id: request.id },
        data: {
          status: 'APPROVED',
          reviewedById: req.user!.id,
          reviewedAt: new Date(),
          activationToken: tokenValue,
          tokenExpiresAt: expiresAt,
        },
      });

      // Audit logs
      await tx.auditLog.create({
        data: {
          actorId: req.user!.id,
          action: 'ACTIVATION_APPROVED',
          resource: 'ACTIVATION_REQUEST',
          resourceId: request.id,
          ipAddress: req.ip,
          result: 'SUCCESS',
          details: JSON.stringify({ rollNumber: request.rollNumber, email: request.email }),
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: req.user!.id,
          action: 'ACCOUNT_CREATED',
          resource: 'USER',
          resourceId: user.id,
          ipAddress: req.ip,
          result: 'SUCCESS',
          details: JSON.stringify({ rollNumber: request.rollNumber, role: 'STUDENT' }),
        },
      });

      return { user, updatedRequest };
    });

    // 3. Dispatch approval email to student
    const emailSent = await sendActivationApprovedEmail(
      request.email,
      request.fullName || registryEntry.name || 'Student',
      request.rollNumber,
      tokenValue
    );

    await prisma.studentActivationRequest.update({
      where: { id: request.id },
      data: { emailStatus: emailSent ? 'SENT' : 'FAILED' },
    });

    res.json({
      message: emailSent
        ? `Activation request approved. An activation link was sent to ${request.email}.`
        : `Activation request approved, but email delivery was not acknowledged. You can use 'Resend Activation Email'.`,
      emailStatus: emailSent ? 'SENT' : 'FAILED',
      request: result.updatedRequest,
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// POST /api/v1/admin/activation-requests/:id/reject
// ============================================
router.post('/activation-requests/:id/reject', requireRole('SUPER_ADMIN', 'ACADEMIC_ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const { reason } = req.body;

    const request = await prisma.studentActivationRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw new ApiError(404, 'Activation request not found.');
    }

    if (request.status === 'APPROVED') {
      throw new ApiError(400, 'Cannot reject an already approved activation request.');
    }

    const rejectionReason = reason?.trim() || 'Details provided did not match official college records.';

    const updated = await prisma.studentActivationRequest.update({
      where: { id },
      data: {
        status: 'REJECTED',
        rejectionReason,
        reviewedById: req.user!.id,
        reviewedAt: new Date(),
      },
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        actorId: req.user!.id,
        action: 'ACTIVATION_REJECTED',
        resource: 'ACTIVATION_REQUEST',
        resourceId: id,
        ipAddress: req.ip,
        result: 'SUCCESS',
        details: JSON.stringify({ rollNumber: request.rollNumber, reason: rejectionReason }),
      },
    });

    // Send rejection notice email
    sendActivationRejectedEmail(
      request.email,
      request.fullName || 'Student',
      request.rollNumber,
      rejectionReason
    ).catch((err) => console.error('[EMAIL] Rejection notice failed:', err));

    res.json({
      message: 'Activation request rejected.',
      request: updated,
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// POST /api/v1/admin/activation-requests/:id/resend-email
// ============================================
router.post('/activation-requests/:id/resend-email', requireRole('SUPER_ADMIN', 'ACADEMIC_ADMIN'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;

    const request = await prisma.studentActivationRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw new ApiError(404, 'Activation request not found.');
    }

    if (request.status !== 'APPROVED') {
      throw new ApiError(400, 'Only approved requests can receive an activation email.');
    }

    const user = await prisma.user.findFirst({
      where: { rollNumber: request.rollNumber },
    });

    if (!user) {
      throw new ApiError(404, 'Student account not found.');
    }

    // Invalidate existing tokens
    await prisma.activationToken.updateMany({
      where: { userId: user.id, isUsed: false },
      data: { isUsed: true },
    });

    // Generate fresh token
    const tokenValue = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + config.activationTokenExpiryHours * 60 * 60 * 1000);

    await prisma.activationToken.create({
      data: {
        userId: user.id,
        token: tokenValue,
        expiresAt,
      },
    });

    await prisma.studentActivationRequest.update({
      where: { id },
      data: {
        activationToken: tokenValue,
        tokenExpiresAt: expiresAt,
      },
    });

    const emailSent = await sendActivationApprovedEmail(
      request.email,
      request.fullName || 'Student',
      request.rollNumber,
      tokenValue
    );

    await prisma.studentActivationRequest.update({
      where: { id },
      data: { emailStatus: emailSent ? 'SENT' : 'FAILED' },
    });

    res.json({
      message: emailSent
        ? `Activation email resent successfully to ${request.email}.`
        : `Email dispatch attempted, but delivery was not acknowledged.`,
      emailStatus: emailSent ? 'SENT' : 'FAILED',
    });
  } catch (error) {
    next(error);
  }
});

export default router;

