import { describe, it, expect } from 'vitest';
import { executeCode, evaluateCodeAgainstTests, compareOutput, type TestCase } from '../services/execution.js';

describe('Online Judge Execution Engine', () => {
  it('should compare output with whitespace tolerance', () => {
    expect(compareOutput('0 1\n', '0 1', 'WHITESPACE_TOLERANT')).toBe(true);
    expect(compareOutput('  0 1  ', '0 1', 'WHITESPACE_TOLERANT')).toBe(true);
    expect(compareOutput('0 2', '0 1', 'WHITESPACE_TOLERANT')).toBe(false);
  });

  it('should execute Python code and return correct stdout', async () => {
    const pythonCode = `
import sys
data = sys.stdin.read().split()
if data:
    n = int(data[0])
    nums = [int(x) for x in data[1:n+1]]
    target = int(data[n+1])
    seen = {}
    for i, num in enumerate(nums):
        d = target - num
        if d in seen:
            print(f"{seen[d]} {i}")
            break
        seen[num] = i
`;
    const result = await executeCode(pythonCode, 'python', '4\n2 7 11 15\n9', 2000);
    expect(result.status).toBe('ACCEPTED');
    expect(result.stdout.trim()).toBe('0 1');
  });

  it('should cleanly handle Python compilation and syntax errors', async () => {
    const brokenCode = `def solve():\n    print("Missing bracket"\n`;
    const result = await executeCode(brokenCode, 'python', '', 2000);
    expect(result.status).toBe('COMPILE_ERROR');
    expect(result.stderr).toContain('SyntaxError');
  });

  it('should handle Time Limit Exceeded (TLE) safely', async () => {
    const infiniteLoopCode = `while True:\n    pass\n`;
    const result = await executeCode(infiniteLoopCode, 'python', '', 1000);
    expect(result.status).toBe('TLE');
  });

  it('should evaluate test case suite and calculate marks and percentage', async () => {
    const pythonCode = `
import sys
s = sys.stdin.read().strip()
if s == s[::-1]:
    print("true")
else:
    print("false")
`;
    const tests: TestCase[] = [
      { input: '121', expectedOutput: 'true', isPublic: true, weight: 5 },
      { input: '-121', expectedOutput: 'false', isPublic: true, weight: 5 },
      { input: '10', expectedOutput: 'false', isPublic: false, weight: 5 },
    ];

    const evalResult = await evaluateCodeAgainstTests(pythonCode, 'python', tests, 15, 2000, true);
    expect(evalResult.status).toBe('ACCEPTED');
    expect(evalResult.passedTests).toBe(3);
    expect(evalResult.percentage).toBe(100);
    expect(evalResult.score).toBe(15);
  });
});
