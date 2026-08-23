import { Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import prisma from '../lib/prisma.js';
import { authenticate, requireStudent } from '../middleware/auth.js';
import { ApiError } from '../middleware/errorHandler.js';

const router = Router();

// ============================================
// GET /api/v1/assessments/daily - 4 Daily Placement Practice Tests
// ============================================
router.get('/daily', authenticate, requireStudent, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];

    // Format friendly date: "Sunday, 23 August"
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' };
    const formattedDate = now.toLocaleDateString('en-US', options);

    // Day of year for deterministic daily rotation
    const startOfYear = new Date(now.getFullYear(), 0, 0);
    const diff = now.getTime() - startOfYear.getTime();
    const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));

    const coreCategories = [
      {
        id: 'QUANTITATIVE',
        label: 'Quantitative Aptitude',
        code: '01',
        accent: 'olive',
        defaultTitle: 'Daily Quantitative Aptitude',
        duration: 15,
        questions: 10,
        marks: 10,
      },
      {
        id: 'LOGICAL',
        label: 'Logical Reasoning',
        code: '02',
        accent: 'blue',
        defaultTitle: 'Daily Logical Reasoning',
        duration: 15,
        questions: 10,
        marks: 10,
      },
      {
        id: 'VERBAL',
        label: 'Verbal Ability',
        code: '03',
        accent: 'purple',
        defaultTitle: 'Daily Verbal Ability',
        duration: 15,
        questions: 10,
        marks: 10,
      },
      {
        id: 'CS_FUNDAMENTALS',
        label: 'CS Fundamentals',
        code: '04',
        accent: 'amber',
        defaultTitle: 'Daily CS Fundamentals',
        duration: 20,
        questions: 10,
        marks: 10,
      },
    ];

    const dailyAssessments = await Promise.all(
      coreCategories.map(async (cat, idx) => {
        let matching = await prisma.assessment.findMany({
          where: {
            status: 'PUBLISHED',
            OR: [
              { category: cat.id },
              { type: cat.id === 'CS_FUNDAMENTALS' ? 'TECHNICAL' : 'APTITUDE', category: cat.id },
            ],
          },
          include: {
            questions: {
              select: { id: true },
            },
          },
          orderBy: { createdAt: 'asc' },
        });

        // Fallback if none found
        if (matching.length === 0) {
          matching = await prisma.assessment.findMany({
            where: { status: 'PUBLISHED' },
            include: { questions: { select: { id: true } } },
            take: 4,
          });
        }

        const setIndex = (dayOfYear + idx * 7) % Math.max(1, matching.length);
        const selected = matching[setIndex] || matching[0];

        if (!selected) {
          return null;
        }

        const setNumber = (dayOfYear % 30) + 1;

        // Check user attempts for this assessment
        const submittedAttempt = await prisma.assessmentAttempt.findFirst({
          where: {
            userId,
            assessmentId: selected.id,
            isSubmitted: true,
          },
          orderBy: { submittedAt: 'desc' },
        });

        const activeAttempt = await prisma.assessmentAttempt.findFirst({
          where: {
            userId,
            assessmentId: selected.id,
            isSubmitted: false,
            expiresAt: { gt: now },
          },
        });

        let status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' = 'NOT_STARTED';
        let attemptData: any = null;

        if (submittedAttempt) {
          status = 'COMPLETED';
          let timeSpentStr = '11 min';
          if (submittedAttempt.startedAt && submittedAttempt.submittedAt) {
            const ms = submittedAttempt.submittedAt.getTime() - submittedAttempt.startedAt.getTime();
            const mins = Math.floor(ms / 60000);
            const secs = Math.floor((ms % 60000) / 1000);
            timeSpentStr = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
          }
          attemptData = {
            id: submittedAttempt.id,
            score: submittedAttempt.score,
            totalMarks: submittedAttempt.totalMarks || selected.totalMarks,
            percentage: submittedAttempt.percentage,
            accuracy: Math.round(submittedAttempt.percentage),
            timeSpent: timeSpentStr,
            submittedAt: submittedAttempt.submittedAt,
          };
        } else if (activeAttempt) {
          status = 'IN_PROGRESS';
          const answeredCount = activeAttempt.answers ? Object.keys(JSON.parse(activeAttempt.answers || '{}')).length : 0;
          attemptData = {
            id: activeAttempt.id,
            startedAt: activeAttempt.startedAt,
            expiresAt: activeAttempt.expiresAt,
            answeredCount,
            totalQuestions: selected.questionCount || selected.questions.length || 10,
          };
        }

        return {
          id: selected.id,
          category: cat.id,
          categoryLabel: cat.label,
          code: cat.code,
          accent: cat.accent,
          title: selected.title || cat.defaultTitle,
          subtitle: `Daily Practice • Set #${setNumber}`,
          setNumber,
          durationMinutes: selected.durationMinutes || cat.duration,
          questionCount: selected.questionCount || selected.questions.length || cat.questions,
          totalMarks: selected.totalMarks || cat.marks,
          status,
          attempt: attemptData,
        };
      })
    );

    const validDaily = dailyAssessments.filter(Boolean);
    const completedCount = validDaily.filter((a: any) => a.status === 'COMPLETED').length;
    const totalCount = validDaily.length;
    const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    res.json({
      date: dateStr,
      formattedDate,
      dayNumber: now.getDate(),
      monthName: now.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
      completedCount,
      totalCount,
      completionPercentage,
      streakDays: 6,
      assessments: validDaily,
      previousPractice: [
        {
          date: 'Yesterday',
          completedCount: 4,
          totalCount: 4,
          averageScore: 76,
        },
        {
          date: '21 Aug',
          completedCount: 3,
          totalCount: 4,
          averageScore: 68,
        },
      ],
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// GET /api/v1/assessments - List available assessments
// ============================================
router.get('/', authenticate, requireStudent, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const now = new Date();
    const type = req.query.type as string;

    const where: any = {
      status: 'PUBLISHED',
      OR: [
        { availableFrom: null },
        { availableFrom: { lte: now } },
      ],
    };

    if (type) {
      where.type = type.toUpperCase();
    }

    const assessments = await prisma.assessment.findMany({
      where,
      select: {
        id: true,
        title: true,
        description: true,
        type: true,
        durationMinutes: true,
        totalMarks: true,
        maxAttempts: true,
        questionCount: true,
        category: true,
        availableFrom: true,
        availableUntil: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Get attempt counts for current user
    const assessmentsWithAttempts = await Promise.all(
      assessments.map(async (assessment) => {
        const attemptCount = await prisma.assessmentAttempt.count({
          where: {
            userId: req.user!.id,
            assessmentId: assessment.id,
            isSubmitted: true,
          },
        });

        const bestAttempt = await prisma.assessmentAttempt.findFirst({
          where: {
            userId: req.user!.id,
            assessmentId: assessment.id,
            isSubmitted: true,
          },
          orderBy: { score: 'desc' },
          select: { score: true, percentage: true, submittedAt: true },
        });

        return {
          ...assessment,
          attemptCount,
          bestScore: bestAttempt?.score || null,
          bestPercentage: bestAttempt?.percentage || null,
          canAttempt: attemptCount < assessment.maxAttempts,
        };
      })
    );

    res.json({ assessments: assessmentsWithAttempts });
  } catch (error) {
    next(error);
  }
});

// ============================================
// POST /api/v1/assessments/:id/start - Start an attempt
// ============================================
router.post('/:id/start', authenticate, requireStudent, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const assessmentId = req.params.id as string;
    const userId = req.user!.id;

    // Get assessment
    const assessment = await prisma.assessment.findUnique({
      where: { id: assessmentId },
      include: {
        questions: true,
        problems: true,
      },
    });

    if (!assessment || assessment.status !== 'PUBLISHED') {
      throw new ApiError(404, 'Assessment not found or not available.');
    }

    // Check availability window
    const now = new Date();
    if (assessment.availableUntil && now > assessment.availableUntil) {
      throw new ApiError(403, 'This assessment is no longer available.');
    }

    // Check max attempts
    const attemptCount = await prisma.assessmentAttempt.count({
      where: { userId, assessmentId, isSubmitted: true },
    });

    if (attemptCount >= assessment.maxAttempts) {
      throw new ApiError(403, 'You have reached the maximum number of attempts for this assessment.');
    }

    // Check for active (unsubmitted) attempt
    const activeAttempt = await prisma.assessmentAttempt.findFirst({
      where: { userId, assessmentId, isSubmitted: false },
    });

    if (activeAttempt) {
      // Check if expired
      if (new Date() > activeAttempt.expiresAt) {
        // Auto-submit expired attempt
        await prisma.assessmentAttempt.update({
          where: { id: activeAttempt.id },
          data: {
            isSubmitted: true,
            submittedAt: activeAttempt.expiresAt,
            score: 0,
            percentage: 0,
          },
        });
      } else {
        // Return existing active attempt
        const questions = getQuestionsForAttempt(assessment);
        res.json({
          attempt: {
            id: activeAttempt.id,
            expiresAt: activeAttempt.expiresAt,
            startedAt: activeAttempt.startedAt,
          },
          questions,
          assessment: {
            id: assessment.id,
            title: assessment.title,
            durationMinutes: assessment.durationMinutes,
            totalMarks: assessment.totalMarks,
            negativeMarking: assessment.negativeMarking,
          },
        });
        return;
      }
    }

    // Create new attempt
    const expiresAt = new Date(Date.now() + assessment.durationMinutes * 60 * 1000);

    const attempt = await prisma.assessmentAttempt.create({
      data: {
        userId,
        assessmentId,
        totalMarks: assessment.totalMarks,
        expiresAt,
      },
    });

    // Get randomized questions (without answers)
    const questions = getQuestionsForAttempt(assessment);

    res.json({
      attempt: {
        id: attempt.id,
        expiresAt: attempt.expiresAt,
        startedAt: attempt.startedAt,
      },
      questions,
      assessment: {
        id: assessment.id,
        title: assessment.title,
        durationMinutes: assessment.durationMinutes,
        totalMarks: assessment.totalMarks,
        negativeMarking: assessment.negativeMarking,
      },
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// POST /api/v1/assessments/:id/submit - Submit attempt
// ============================================
router.post('/:id/submit', authenticate, requireStudent, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const assessmentId = req.params.id as string;
    const userId = req.user!.id;
    const { attemptId, answers } = req.body;

    // Find the attempt - MUST belong to authenticated user
    const attempt = await prisma.assessmentAttempt.findFirst({
      where: {
        id: attemptId,
        userId, // IDOR protection
        assessmentId,
        isSubmitted: false,
      },
    });

    if (!attempt) {
      throw new ApiError(404, 'No active attempt found.');
    }

    // Server-side timer enforcement
    const now = new Date();
    const isExpired = now > attempt.expiresAt;

    // Get assessment with questions for scoring
    const assessment = await prisma.assessment.findUnique({
      where: { id: assessmentId },
      include: { questions: true },
    });

    if (!assessment) {
      throw new ApiError(404, 'Assessment not found.');
    }

    // SERVER-SIDE SCORING
    let score = 0;
    const answerMap = answers || {};

    for (const question of assessment.questions) {
      const studentAnswer = answerMap[question.id];
      if (studentAnswer === question.correctAnswer) {
        score += question.marks;
      } else if (studentAnswer && assessment.negativeMarking > 0) {
        score -= assessment.negativeMarking;
      }
    }

    score = Math.max(0, score);
    const percentage = assessment.totalMarks > 0 ? (score / assessment.totalMarks) * 100 : 0;

    // Update attempt
    await prisma.assessmentAttempt.update({
      where: { id: attempt.id },
      data: {
        answers: JSON.stringify(answerMap),
        score,
        percentage: Math.round(percentage * 100) / 100,
        isSubmitted: true,
        submittedAt: isExpired ? attempt.expiresAt : now,
      },
    });

    res.json({
      message: isExpired ? 'Time expired. Your answers have been auto-submitted.' : 'Assessment submitted successfully!',
      result: {
        score,
        totalMarks: assessment.totalMarks,
        percentage: Math.round(percentage * 100) / 100,
        passed: percentage >= assessment.passingScore,
      },
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// GET /api/v1/assessments/:id/result
// ============================================
router.get('/:id/result', authenticate, requireStudent, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const assessmentId = req.params.id as string;

    const attempts = await prisma.assessmentAttempt.findMany({
      where: {
        userId: req.user!.id, // IDOR protection
        assessmentId,
        isSubmitted: true,
      },
      orderBy: { submittedAt: 'desc' },
    });

    if (attempts.length === 0) {
      throw new ApiError(404, 'No submitted attempts found.');
    }

    const assessment = await prisma.assessment.findUnique({
      where: { id: assessmentId },
      select: { title: true, totalMarks: true, passingScore: true, type: true },
    });

    res.json({
      assessment,
      attempts: attempts.map((a) => ({
        id: a.id,
        score: a.score,
        totalMarks: a.totalMarks,
        percentage: a.percentage,
        passed: a.percentage >= (assessment?.passingScore || 0),
        startedAt: a.startedAt,
        submittedAt: a.submittedAt,
      })),
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// HELPER: Get questions for attempt (without answers)
// ============================================
function getQuestionsForAttempt(assessment: any) {
  let questions = assessment.questions.map((q: any) => ({
    id: q.id,
    questionText: q.questionText,
    category: q.category,
    difficulty: q.difficulty,
    options: JSON.parse(q.options),
    marks: q.marks,
  }));

  // Randomize question order
  if (assessment.randomizeQuestions) {
    questions = shuffleArray(questions);
  }

  // Randomize option order within each question
  if (assessment.randomizeOptions) {
    questions = questions.map((q: any) => ({
      ...q,
      options: shuffleArray(q.options),
    }));
  }

  return questions;
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default router;
