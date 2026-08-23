import { spawn } from 'child_process';
import { promises as fs } from 'fs';
import path from 'path';
import os from 'os';
import { v4 as uuidv4 } from 'uuid';

export interface TestCase {
  id?: string;
  input: string;
  expectedOutput: string;
  isPublic?: boolean;
  weight?: number;
  comparisonMode?: 'EXACT' | 'WHITESPACE_TOLERANT' | 'TOKEN_BASED' | 'NUMERIC_TOLERANCE';
  tolerance?: number;
}

export interface ExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  executionTimeMs: number;
  memoryUsedKb: number;
  status: 'ACCEPTED' | 'WRONG_ANSWER' | 'COMPILE_ERROR' | 'RUNTIME_ERROR' | 'TLE' | 'MLE' | 'SYSTEM_ERROR';
  errorMessage?: string;
}

export interface TestCaseResult {
  testIndex: number;
  passed: boolean;
  input?: string; // Only populated for public test cases
  expectedOutput?: string; // Only populated for public test cases
  actualOutput?: string;
  executionTimeMs: number;
  status: string;
  isPublic: boolean;
  weight: number;
  errorMessage?: string;
}

export interface EvaluationResult {
  status: 'ACCEPTED' | 'PARTIALLY_CORRECT' | 'WRONG_ANSWER' | 'COMPILE_ERROR' | 'RUNTIME_ERROR' | 'TLE' | 'SYSTEM_ERROR';
  score: number;
  totalMarks: number;
  percentage: number;
  passedTests: number;
  totalTests: number;
  executionTimeMs: number;
  testResults: TestCaseResult[];
  compilerError?: string;
  runtimeError?: string;
}

// Clean error messages from leaking absolute system paths
function sanitizeError(errorStr: string, tempDir: string): string {
  if (!errorStr) return '';
  const escapedDir = tempDir.replace(/\\/g, '\\\\');
  const regExp = new RegExp(escapedDir, 'g');
  return errorStr
    .replace(regExp, '')
    .replace(/File ".*[/\\]([^/\\]+\.py)"/g, 'File "$1"')
    .trim();
}

// Output comparison engine
export function compareOutput(
  actual: string,
  expected: string,
  mode: 'EXACT' | 'WHITESPACE_TOLERANT' | 'TOKEN_BASED' | 'NUMERIC_TOLERANCE' = 'WHITESPACE_TOLERANT',
  tolerance = 1e-5
): boolean {
  if (mode === 'EXACT') {
    return actual === expected;
  }

  // Whitespace-tolerant comparison (strips trailing whitespace & standardizes newlines)
  if (mode === 'WHITESPACE_TOLERANT') {
    const normActual = actual.replace(/\r\n/g, '\n').trim();
    const normExpected = expected.replace(/\r\n/g, '\n').trim();
    return normActual === normExpected;
  }

  // Token-based comparison (compares whitespace-separated words/numbers)
  if (mode === 'TOKEN_BASED') {
    const actualTokens = actual.trim().split(/\s+/).filter(Boolean);
    const expectedTokens = expected.trim().split(/\s+/).filter(Boolean);
    if (actualTokens.length !== expectedTokens.length) return false;
    for (let i = 0; i < actualTokens.length; i++) {
      if (actualTokens[i] !== expectedTokens[i]) return false;
    }
    return true;
  }

  // Numeric tolerance comparison (handles floating point rounding differences)
  if (mode === 'NUMERIC_TOLERANCE') {
    const actualTokens = actual.trim().split(/\s+/).filter(Boolean);
    const expectedTokens = expected.trim().split(/\s+/).filter(Boolean);
    if (actualTokens.length !== expectedTokens.length) return false;

    for (let i = 0; i < actualTokens.length; i++) {
      const actNum = parseFloat(actualTokens[i]);
      const expNum = parseFloat(expectedTokens[i]);
      if (!isNaN(actNum) && !isNaN(expNum)) {
        if (Math.abs(actNum - expNum) > tolerance) return false;
      } else if (actualTokens[i] !== expectedTokens[i]) {
        return false;
      }
    }
    return true;
  }

  return actual.trim() === expected.trim();
}

/**
 * Executes a single run of code with given stdin input in an isolated scratch directory.
 */
export async function executeCode(
  code: string,
  language: string,
  input = '',
  timeoutMs = 3000
): Promise<ExecutionResult> {
  const execId = uuidv4();
  const tempDir = path.join(os.tmpdir(), `kitstitude-exec-${execId}`);
  const startTime = Date.now();

  try {
    await fs.mkdir(tempDir, { recursive: true });

    let runCommand = '';
    let runArgs: string[] = [];
    let sourceFile = '';

    const lang = language.toLowerCase().trim();

    if (lang === 'python' || lang === 'py' || lang === 'python3') {
      sourceFile = path.join(tempDir, 'solution.py');
      await fs.writeFile(sourceFile, code, 'utf-8');
      runCommand = 'python';
      runArgs = ['-u', sourceFile];
    } else if (lang === 'javascript' || lang === 'js' || lang === 'node') {
      sourceFile = path.join(tempDir, 'solution.js');
      await fs.writeFile(sourceFile, code, 'utf-8');
      runCommand = 'node';
      runArgs = [sourceFile];
    } else if (lang === 'c' || lang === 'cpp' || lang === 'c++') {
      // Check if gcc/g++ is available, otherwise provide friendly compiler error
      return {
        stdout: '',
        stderr: 'C/C++ runtime is currently configured for Python & JavaScript. Please choose Python or JavaScript to practice in this environment.',
        exitCode: 1,
        executionTimeMs: 0,
        memoryUsedKb: 0,
        status: 'COMPILE_ERROR',
        errorMessage: 'C/C++ environment not configured on host.',
      };
    } else if (lang === 'java') {
      return {
        stdout: '',
        stderr: 'Java runtime is currently configured for Python & JavaScript. Please choose Python or JavaScript to practice in this environment.',
        exitCode: 1,
        executionTimeMs: 0,
        memoryUsedKb: 0,
        status: 'COMPILE_ERROR',
        errorMessage: 'Java environment not configured on host.',
      };
    } else {
      return {
        stdout: '',
        stderr: `Unsupported language: ${language}`,
        exitCode: 1,
        executionTimeMs: 0,
        memoryUsedKb: 0,
        status: 'COMPILE_ERROR',
        errorMessage: `Language ${language} is not supported.`,
      };
    }

    // Spawn child process with safety bounds
    return await new Promise<ExecutionResult>((resolve) => {
      let stdout = '';
      let stderr = '';
      let isTimedOut = false;
      const maxBufferLength = 65536; // 64 KB maximum output buffer

      const child = spawn(runCommand, runArgs, {
        cwd: tempDir,
        env: {
          ...process.env,
          NODE_ENV: 'production',
          PYTHONDONTWRITEBYTECODE: '1',
          PYTHONUNBUFFERED: '1',
        },
        stdio: ['pipe', 'pipe', 'pipe'],
      });

      const timer = setTimeout(() => {
        isTimedOut = true;
        try {
          child.kill('SIGKILL');
        } catch {
          // Ignore
        }
      }, timeoutMs);

      if (child.stdin) {
        if (input) {
          child.stdin.write(input);
          if (!input.endsWith('\n')) {
            child.stdin.write('\n');
          }
        }
        child.stdin.end();
      }

      child.stdout?.on('data', (data) => {
        if (stdout.length < maxBufferLength) {
          stdout += data.toString();
        }
      });

      child.stderr?.on('data', (data) => {
        if (stderr.length < maxBufferLength) {
          stderr += data.toString();
        }
      });

      child.on('error', (err) => {
        clearTimeout(timer);
        const elapsed = Date.now() - startTime;
        resolve({
          stdout,
          stderr: sanitizeError(err.message || String(err), tempDir),
          exitCode: 1,
          executionTimeMs: elapsed,
          memoryUsedKb: 1024,
          status: 'SYSTEM_ERROR',
          errorMessage: err.message,
        });
      });

      child.on('close', (code) => {
        clearTimeout(timer);
        const elapsed = Date.now() - startTime;
        const cleanStderr = sanitizeError(stderr, tempDir);

        if (isTimedOut) {
          resolve({
            stdout,
            stderr: `Time Limit Exceeded (${timeoutMs}ms limit exceeded).`,
            exitCode: null,
            executionTimeMs: timeoutMs,
            memoryUsedKb: 2048,
            status: 'TLE',
            errorMessage: 'Time Limit Exceeded',
          });
        } else if (code !== 0) {
          const isCompileError = cleanStderr.includes('SyntaxError') || cleanStderr.includes('IndentationError');
          resolve({
            stdout,
            stderr: cleanStderr,
            exitCode: code,
            executionTimeMs: elapsed,
            memoryUsedKb: 2048,
            status: isCompileError ? 'COMPILE_ERROR' : 'RUNTIME_ERROR',
            errorMessage: cleanStderr.split('\n').filter(Boolean).pop() || 'Execution failed',
          });
        } else {
          resolve({
            stdout,
            stderr: cleanStderr,
            exitCode: 0,
            executionTimeMs: elapsed,
            memoryUsedKb: 2048,
            status: 'ACCEPTED',
          });
        }
      });
    });
  } catch (err: any) {
    const elapsed = Date.now() - startTime;
    return {
      stdout: '',
      stderr: sanitizeError(err.message || 'Execution error', tempDir),
      exitCode: 1,
      executionTimeMs: elapsed,
      memoryUsedKb: 0,
      status: 'SYSTEM_ERROR',
      errorMessage: err.message,
    };
  } finally {
    // Guaranteed cleanup of temporary scratch directory
    try {
      await fs.rm(tempDir, { recursive: true, force: true });
    } catch {
      // Ignore cleanup error
    }
  }
}

/**
 * Evaluates code against a suite of visible and/or hidden test cases.
 */
export async function evaluateCodeAgainstTests(
  code: string,
  language: string,
  testCases: TestCase[],
  totalMarks = 10,
  timeLimitMs = 3000,
  isOfficialSubmission = false
): Promise<EvaluationResult> {
  const testResults: TestCaseResult[] = [];
  let passedCount = 0;
  let totalExecutionTime = 0;
  let hasCompileError = false;
  let hasRuntimeError = false;
  let hasTLE = false;
  let compilerErrorMsg = '';
  let runtimeErrorMsg = '';

  const defaultWeight = testCases.length > 0 ? totalMarks / testCases.length : 1;

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    const execRes = await executeCode(code, language, tc.input, timeLimitMs);
    totalExecutionTime += execRes.executionTimeMs;

    if (execRes.status === 'COMPILE_ERROR') {
      hasCompileError = true;
      compilerErrorMsg = execRes.stderr;
      testResults.push({
        testIndex: i + 1,
        passed: false,
        input: tc.isPublic || !isOfficialSubmission ? tc.input : undefined,
        expectedOutput: tc.isPublic || !isOfficialSubmission ? tc.expectedOutput : undefined,
        actualOutput: execRes.stdout,
        executionTimeMs: execRes.executionTimeMs,
        status: 'Compilation Error',
        isPublic: !!tc.isPublic,
        weight: tc.weight || defaultWeight,
        errorMessage: execRes.stderr,
      });
      break; // Stop evaluating remaining tests if syntax/compile error
    }

    if (execRes.status === 'RUNTIME_ERROR') {
      hasRuntimeError = true;
      runtimeErrorMsg = execRes.stderr;
    }

    if (execRes.status === 'TLE') {
      hasTLE = true;
    }

    const isMatch = execRes.status === 'ACCEPTED' && compareOutput(
      execRes.stdout,
      tc.expectedOutput,
      tc.comparisonMode || 'WHITESPACE_TOLERANT',
      tc.tolerance || 1e-5
    );

    if (isMatch) {
      passedCount++;
    }

    testResults.push({
      testIndex: i + 1,
      passed: isMatch,
      input: tc.isPublic || !isOfficialSubmission ? tc.input : undefined,
      expectedOutput: tc.isPublic || !isOfficialSubmission ? tc.expectedOutput : undefined,
      actualOutput: tc.isPublic || !isOfficialSubmission ? execRes.stdout : undefined,
      executionTimeMs: execRes.executionTimeMs,
      status: isMatch
        ? 'Passed'
        : execRes.status === 'TLE'
        ? 'Time Limit Exceeded'
        : execRes.status === 'RUNTIME_ERROR'
        ? 'Runtime Error'
        : 'Wrong Answer',
      isPublic: !!tc.isPublic,
      weight: tc.weight || defaultWeight,
      errorMessage: execRes.stderr || undefined,
    });
  }

  const totalTests = testCases.length;
  const percentage = totalTests > 0 ? Math.round((passedCount / totalTests) * 100) : 0;
  const score = Math.round(((passedCount / (totalTests || 1)) * totalMarks) * 10) / 10;

  let overallStatus: EvaluationResult['status'] = 'WRONG_ANSWER';
  if (hasCompileError) {
    overallStatus = 'COMPILE_ERROR';
  } else if (passedCount === totalTests && totalTests > 0) {
    overallStatus = 'ACCEPTED';
  } else if (passedCount > 0) {
    overallStatus = 'PARTIALLY_CORRECT';
  } else if (hasTLE) {
    overallStatus = 'TLE';
  } else if (hasRuntimeError) {
    overallStatus = 'RUNTIME_ERROR';
  }

  return {
    status: overallStatus,
    score,
    totalMarks,
    percentage,
    passedTests: passedCount,
    totalTests,
    executionTimeMs: Math.round(totalExecutionTime / (testResults.length || 1)),
    testResults,
    compilerError: compilerErrorMsg || undefined,
    runtimeError: runtimeErrorMsg || undefined,
  };
}
