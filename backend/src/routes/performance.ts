import { Router, type Request, type Response, type NextFunction } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, requireStudent } from '../middleware/auth.js';

const router = Router();

// ============================================
// GET /api/v1/performance - Student performance stats
// ============================================
router.get('/', authenticate, requireStudent, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;

    // Attendance stats
    const totalAttendance = await prisma.attendanceRecord.count({
      where: { userId },
    });

    // Assessment stats
    const completedAttempts = await prisma.assessmentAttempt.findMany({
      where: { userId, isSubmitted: true },
      include: {
        assessment: {
          select: { title: true, type: true, category: true },
        },
      },
      orderBy: { submittedAt: 'desc' },
    });

    // Calculate averages by type
    const aptitudeAttempts = completedAttempts.filter((a) => a.assessment.type === 'APTITUDE');
    const codingAttempts = completedAttempts.filter((a) => a.assessment.type === 'CODING');
    const technicalAttempts = completedAttempts.filter((a) => a.assessment.type === 'TECHNICAL');

    const avgAptitude = aptitudeAttempts.length > 0
      ? aptitudeAttempts.reduce((sum, a) => sum + a.percentage, 0) / aptitudeAttempts.length
      : 0;

    const avgCoding = codingAttempts.length > 0
      ? codingAttempts.reduce((sum, a) => sum + a.percentage, 0) / codingAttempts.length
      : 0;

    const avgTechnical = technicalAttempts.length > 0
      ? technicalAttempts.reduce((sum, a) => sum + a.percentage, 0) / technicalAttempts.length
      : 0;

    // Recent activity (last 10)
    const recentActivity = completedAttempts.slice(0, 10).map((a) => ({
      assessmentTitle: a.assessment.title,
      type: a.assessment.type,
      score: a.score,
      totalMarks: a.totalMarks,
      percentage: a.percentage,
      submittedAt: a.submittedAt,
    }));

    // Category-wise performance
    const categoryScores: Record<string, { total: number; count: number }> = {};
    for (const attempt of completedAttempts) {
      const cat = attempt.assessment.category || attempt.assessment.type;
      if (!categoryScores[cat]) {
        categoryScores[cat] = { total: 0, count: 0 };
      }
      categoryScores[cat].total += attempt.percentage;
      categoryScores[cat].count += 1;
    }

    const topicPerformance = Object.entries(categoryScores).map(([topic, data]) => ({
      topic,
      averageScore: Math.round((data.total / data.count) * 100) / 100,
      attempts: data.count,
    }));

    // Daily streak
    const recentAttendance = await prisma.attendanceRecord.findMany({
      where: { userId },
      orderBy: { attendanceDate: 'desc' },
      take: 30,
    });

    let streak = 0;
    const today = new Date().toISOString().split('T')[0];
    const attendanceDates = recentAttendance.map((r) => r.attendanceDate);

    for (let i = 0; i < 30; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      if (attendanceDates.includes(dateStr)) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }

    res.json({
      performance: {
        attendance: {
          totalPresent: totalAttendance,
          streak,
        },
        assessments: {
          totalCompleted: completedAttempts.length,
          aptitudeAverage: Math.round(avgAptitude * 100) / 100,
          codingAverage: Math.round(avgCoding * 100) / 100,
          technicalAverage: Math.round(avgTechnical * 100) / 100,
          overallAverage: completedAttempts.length > 0
            ? Math.round(
                (completedAttempts.reduce((sum, a) => sum + a.percentage, 0) / completedAttempts.length) * 100
              ) / 100
            : 0,
        },
        topicPerformance,
        recentActivity,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
