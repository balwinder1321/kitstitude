import { Router, type Request, type Response, type NextFunction } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate } from '../middleware/auth.js';
import { executeCode, evaluateCodeAgainstTests, type TestCase } from '../services/execution.js';

const router = Router();

// ============================================
// 1. GET ALL CODING PROBLEMS / CHALLENGES
// ============================================
router.get('/problems', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category, difficulty, search } = req.query;
    const userId = req.user!.id;

    const where: any = {};
    if (difficulty && typeof difficulty === 'string' && difficulty !== 'ALL') {
      where.difficulty = difficulty.toUpperCase();
    }

    const problems = await prisma.codingProblem.findMany({
      where,
      orderBy: { createdAt: 'asc' },
      include: {
        submissions: {
          where: { userId },
          select: { status: true, score: true, submittedAt: true },
          orderBy: { score: 'desc' },
          take: 1,
        },
      },
    });

    let filtered = problems;
    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      filtered = problems.filter(
        (p: any) =>
          p.title.toLowerCase().includes(q) ||
          p.problemStatement.toLowerCase().includes(q) ||
          p.difficulty.toLowerCase().includes(q)
      );
    }

    if (category && typeof category === 'string' && category !== 'ALL') {
      const cat = category.toLowerCase();
      filtered = filtered.filter(
        (p: any) =>
          p.title.toLowerCase().includes(cat) ||
          p.problemStatement.toLowerCase().includes(cat)
      );
    }

    const problemList = filtered.map((p: any) => {
      let sampleTestsCount = 0;
      let hiddenTestsCount = 0;
      try {
        if (p.testCases) sampleTestsCount = JSON.parse(p.testCases).length;
        if (p.hiddenTestCases) hiddenTestsCount = JSON.parse(p.hiddenTestCases).length;
      } catch {
        // Ignore parse error
      }

      const bestSub = p.submissions?.[0];
      const isSolved = bestSub?.status === 'ACCEPTED';
      const isAttempted = (p.submissions?.length || 0) > 0;

      return {
        id: p.id,
        title: p.title,
        difficulty: p.difficulty,
        marks: p.marks,
        timeLimitMs: p.timeLimitMs,
        memoryLimitMb: p.memoryLimitMb,
        supportedLanguages: p.supportedLanguages.split(','),
        totalTestCases: sampleTestsCount + hiddenTestsCount,
        isSolved,
        isAttempted,
        bestScore: bestSub?.score || 0,
        createdAt: p.createdAt,
      };
    });

    // Summary statistics for student
    const totalCount = problemList.length;
    const solvedCount = problemList.filter((p: any) => p.isSolved).length;
    const attemptedCount = problemList.filter((p: any) => p.isAttempted && !p.isSolved).length;

    res.json({
      problems: problemList,
      stats: {
        total: totalCount,
        solved: solvedCount,
        inProgress: attemptedCount,
        accuracy: totalCount > 0 ? Math.round((solvedCount / totalCount) * 100) : 0,
      },
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// 2. GET SINGLE CODING PROBLEM (Safe - Hides Hidden Tests)
// ============================================
router.get('/problems/:id', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const userId = req.user!.id;

    const problem = await prisma.codingProblem.findUnique({
      where: { id },
    });

    if (!problem) {
      res.status(404).json({ error: 'Coding problem not found' });
      return;
    }

    const submissions = await prisma.codingSubmission.findMany({
      where: { problemId: id, userId },
      orderBy: { submittedAt: 'desc' },
      take: 5,
    });

    let publicTestCases: any[] = [];
    try {
      if (problem.testCases) {
        publicTestCases = JSON.parse(problem.testCases);
      }
    } catch {
      publicTestCases = [];
    }

    let examples: any[] = [];
    try {
      if (problem.examples) {
        examples = JSON.parse(problem.examples);
      }
    } catch {
      examples = [];
    }

    // Default starter codes for supported languages
    const starterCodes: Record<string, string> = {
      python: `def solve():\n    # Read input and print the result\n    import sys\n    input_data = sys.stdin.read().split()\n    if not input_data:\n        return\n    # Write your solution here\n    pass\n\nif __name__ == "__main__":\n    solve()\n`,
      javascript: `// Solution in Node.js\nconst fs = require('fs');\n\nfunction solve() {\n    const input = fs.readFileSync(0, 'utf-8').trim();\n    if (!input) return;\n    // Write your solution here\n}\n\nsolve();\n`,
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios_base::sync_with_stdio(false);\n    cin.tie(NULL);\n    // Write your solution here\n    return 0;\n}\n`,
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your solution here\n    }\n}\n`,
    };

    // NEVER include problem.hiddenTestCases in the student response
    res.json({
      problem: {
        id: problem.id,
        title: problem.title,
        problemStatement: problem.problemStatement,
        constraints: problem.constraints,
        examples,
        inputFormat: problem.inputFormat,
        outputFormat: problem.outputFormat,
        timeLimitMs: problem.timeLimitMs,
        memoryLimitMb: problem.memoryLimitMb,
        supportedLanguages: problem.supportedLanguages.split(','),
        marks: problem.marks,
        difficulty: problem.difficulty,
        sampleTestCases: publicTestCases.map((tc: any, idx: number) => ({
          testIndex: idx + 1,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          explanation: tc.explanation || undefined,
        })),
        starterCodes,
        recentSubmissions: submissions.map((s: any) => ({
          id: s.id,
          language: s.language,
          status: s.status,
          score: s.score,
          executionTimeMs: s.executionTimeMs,
          submittedAt: s.submittedAt,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// 3. RUN CODE (Sample Test Cases or Custom Input)
// ============================================
router.post('/problems/:id/run', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const { code, language, customInput } = req.body;

    if (!code || typeof code !== 'string') {
      res.status(400).json({ error: 'Source code is required' });
      return;
    }

    if (!language || typeof language !== 'string') {
      res.status(400).json({ error: 'Programming language is required' });
      return;
    }

    const problem = await prisma.codingProblem.findUnique({
      where: { id },
      select: { testCases: true, timeLimitMs: true },
    });

    if (!problem) {
      res.status(404).json({ error: 'Problem not found' });
      return;
    }

    // 1. Custom Input execution mode
    if (customInput !== undefined && customInput !== null) {
      const execResult = await executeCode(code, language, String(customInput), problem.timeLimitMs || 3000);
      res.json({
        mode: 'CUSTOM_INPUT',
        stdout: execResult.stdout,
        stderr: execResult.stderr,
        executionTimeMs: execResult.executionTimeMs,
        status: execResult.status,
        errorMessage: execResult.errorMessage,
      });
      return;
    }

    // 2. Visible Public Sample Test Cases mode
    let sampleTests: TestCase[] = [];
    try {
      if (problem.testCases) {
        sampleTests = JSON.parse(problem.testCases).map((tc: any) => ({
          ...tc,
          isPublic: true,
        }));
      }
    } catch {
      sampleTests = [];
    }

    if (sampleTests.length === 0) {
      // Fallback single run with empty input if no sample tests configured
      const execResult = await executeCode(code, language, '', problem.timeLimitMs || 3000);
      res.json({
        mode: 'SAMPLE_TESTS',
        testResults: [
          {
            testIndex: 1,
            passed: execResult.status === 'ACCEPTED',
            actualOutput: execResult.stdout,
            executionTimeMs: execResult.executionTimeMs,
            status: execResult.status === 'ACCEPTED' ? 'Passed' : execResult.status,
            isPublic: true,
            weight: 1,
            errorMessage: execResult.stderr,
          },
        ],
        allPassed: execResult.status === 'ACCEPTED',
        executionTimeMs: execResult.executionTimeMs,
      });
      return;
    }

    const evalResult = await evaluateCodeAgainstTests(
      code,
      language,
      sampleTests,
      10,
      problem.timeLimitMs || 3000,
      false // Run mode - reveal inputs & outputs
    );

    res.json({
      mode: 'SAMPLE_TESTS',
      status: evalResult.status,
      passedTests: evalResult.passedTests,
      totalTests: evalResult.totalTests,
      allPassed: evalResult.passedTests === evalResult.totalTests,
      executionTimeMs: evalResult.executionTimeMs,
      testResults: evalResult.testResults,
      compilerError: evalResult.compilerError,
      runtimeError: evalResult.runtimeError,
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// 4. SUBMIT CODE (Evaluation Against Hidden Tests & Grading)
// ============================================
router.post('/problems/:id/submit', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const { code, language } = req.body;
    const userId = req.user!.id;

    if (!code || typeof code !== 'string') {
      res.status(400).json({ error: 'Source code is required' });
      return;
    }

    if (!language || typeof language !== 'string') {
      res.status(400).json({ error: 'Language is required' });
      return;
    }

    const problem = await prisma.codingProblem.findUnique({
      where: { id },
    });

    if (!problem) {
      res.status(404).json({ error: 'Problem not found' });
      return;
    }

    let publicTests: TestCase[] = [];
    let hiddenTests: TestCase[] = [];

    try {
      if (problem.testCases) {
        publicTests = JSON.parse(problem.testCases).map((tc: any) => ({ ...tc, isPublic: true }));
      }
      if (problem.hiddenTestCases) {
        hiddenTests = JSON.parse(problem.hiddenTestCases).map((tc: any) => ({ ...tc, isPublic: false }));
      }
    } catch {
      // Fallback
    }

    // Combine all test cases for full evaluation
    const allTests: TestCase[] = [...publicTests, ...hiddenTests];

    if (allTests.length === 0) {
      allTests.push({ input: '', expectedOutput: '', isPublic: false, weight: problem.marks });
    }

    const evalResult = await evaluateCodeAgainstTests(
      code,
      language,
      allTests,
      problem.marks || 10,
      problem.timeLimitMs || 3000,
      true // Official submission mode (masks hidden inputs)
    );

    // Save submission to database
    const submission = await prisma.codingSubmission.create({
      data: {
        userId,
        problemId: problem.id,
        code,
        language,
        status: evalResult.status,
        score: Math.round(evalResult.score),
        executionTimeMs: evalResult.executionTimeMs,
        testResults: JSON.stringify(evalResult.testResults),
      },
    });

    // Update student's daily performance aggregated score
    const today = new Date().toISOString().split('T')[0];
    const existingPerf = await prisma.performanceRecord.findUnique({
      where: { userId_recordDate: { userId, recordDate: today } },
    });

    if (existingPerf) {
      await prisma.performanceRecord.update({
        where: { id: existingPerf.id },
        data: {
          codingScore: Math.max(existingPerf.codingScore, evalResult.percentage),
          overallScore: Math.round((existingPerf.aptitudeScore + Math.max(existingPerf.codingScore, evalResult.percentage)) / 2),
        },
      });
    }

    res.json({
      submissionId: submission.id,
      status: evalResult.status,
      score: evalResult.score,
      totalMarks: evalResult.totalMarks,
      percentage: evalResult.percentage,
      passedTests: evalResult.passedTests,
      totalTests: evalResult.totalTests,
      executionTimeMs: evalResult.executionTimeMs,
      testResults: evalResult.testResults,
      compilerError: evalResult.compilerError,
      runtimeError: evalResult.runtimeError,
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// 5. GET SUBMISSION HISTORY FOR A PROBLEM
// ============================================
router.get('/problems/:id/submissions', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const userId = req.user!.id;

    const submissions = await prisma.codingSubmission.findMany({
      where: { problemId: id, userId },
      orderBy: { submittedAt: 'desc' },
      take: 20,
    });

    res.json({
      submissions: submissions.map((s: any) => ({
        id: s.id,
        language: s.language,
        status: s.status,
        score: s.score,
        code: s.code,
        executionTimeMs: s.executionTimeMs,
        submittedAt: s.submittedAt,
        testResults: s.testResults ? JSON.parse(s.testResults) : [],
      })),
    });
  } catch (error) {
    next(error);
  }
});

export default router;
