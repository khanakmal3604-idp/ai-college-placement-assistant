import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';

export type JudgeLanguage = 'python' | 'java' | 'c' | 'sql';

export type JudgeStatus =
  | 'Accepted'
  | 'Wrong Answer'
  | 'Compilation Error'
  | 'Runtime Error'
  | 'Time Limit Exceeded'
  | 'Empty Submission'
  | 'Judge Error';

export interface TestCasePayload {
  id: string;
  input: string;
  expectedOutput: string;
  isHidden?: boolean;
}

export interface SqlSchemaPayload {
  tableName: string;
  columns: { name: string; type: string }[];
  rows: Record<string, any>[];
}

export interface CodeExecutionRequest {
  language: JudgeLanguage;
  code: string;
  testCases?: TestCasePayload[];
  sqlSchema?: SqlSchemaPayload;
  expectedSqlOutput?: Record<string, any>[];
  timeLimitMs?: number;
  submissionId?: string;
}

export interface TestCaseResult {
  id: string;
  status: 'Passed' | 'Wrong Answer' | 'Runtime Error' | 'Time Limit Exceeded';
  input?: string;
  expectedOutput?: string;
  actualOutput?: string;
  error?: string;
  executionTimeMs: number;
}

export interface CodeExecutionResponse {
  success: boolean;
  status: JudgeStatus;
  message: string;
  totalTestCases: number;
  passedTestCases: number;
  results: TestCaseResult[];
  compileOutput?: string;
  executionTimeMs: number;
  submissionId?: string;
}

/**
 * Compare two outputs for equality with appropriate normalization:
 * - Trims whitespace & converts CRLF to LF
 * - Handles booleans ('True' vs 'true')
 * - Handles numeric equality (8 vs 8.0)
 * - Handles lists/arrays ('[1, 2]' vs '1 2' vs '[1,2]')
 * - Never treats empty output as matching non-empty expected output
 */
export function compareOutputs(actualRaw: any, expectedRaw: any): boolean {
  if (actualRaw === undefined || actualRaw === null || expectedRaw === undefined || expectedRaw === null) {
    return false;
  }

  const actual = String(actualRaw).replace(/\r\n/g, '\n').trim();
  const expected = String(expectedRaw).replace(/\r\n/g, '\n').trim();

  // If one is empty and other isn't, they are strictly NOT equal
  if (!actual && expected) return false;
  if (!expected && actual) return false;
  if (actual === expected) return true;

  // 1. Boolean check (True / true / False / false)
  const actualLow = actual.toLowerCase();
  const expectedLow = expected.toLowerCase();
  const isBoolActual = actualLow === 'true' || actualLow === 'false';
  const isBoolExpected = expectedLow === 'true' || expectedLow === 'false';
  if (isBoolActual && isBoolExpected) {
    return actualLow === expectedLow;
  }

  // 2. Numeric check (integer & floating point with epsilon)
  const numActual = Number(actual);
  const numExpected = Number(expected);
  if (!isNaN(numActual) && !isNaN(numExpected) && actual !== '' && expected !== '') {
    return Math.abs(numActual - numExpected) < 1e-6;
  }

  // 3. Array / list check: e.g. "[1, 2]" vs "[1,2]" vs "1 2"
  const tryParseTokens = (str: string): string[] | null => {
    try {
      if (str.startsWith('[') && str.endsWith(']')) {
        const parsed = JSON.parse(str.replace(/'/g, '"'));
        if (Array.isArray(parsed)) return parsed.map((item) => String(item).trim());
      }
    } catch {}
    const tokens = str.replace(/[[\],]/g, ' ').trim().split(/\s+/).filter(Boolean);
    return tokens.length > 0 ? tokens : null;
  };

  const actualList = tryParseTokens(actual);
  const expectedList = tryParseTokens(expected);
  if (actualList && expectedList && actualList.length === expectedList.length) {
    const listMatch = actualList.every((item, i) => compareOutputs(item, expectedList[i]));
    if (listMatch) return true;
  }

  // 4. Line-by-line comparison ignoring trailing line spaces
  const actualLines = actual.split('\n').map((l) => l.trimEnd());
  const expectedLines = expected.split('\n').map((l) => l.trimEnd());
  if (actualLines.length === expectedLines.length) {
    if (actualLines.every((l, i) => l === expectedLines[i])) return true;
  }

  return false;
}

/**
 * Execute a child process with a hard timeout and captured stdio
 */
export function runProcess(
  command: string,
  args: string[],
  cwd: string,
  stdinContent: string = '',
  timeoutMs: number = 3000
): Promise<{ stdout: string; stderr: string; exitCode: number | null; timedOut: boolean; durationMs: number }> {
  return new Promise((resolve) => {
    const startTime = Date.now();
    let stdout = '';
    let stderr = '';
    let timedOut = false;

    let proc: any;
    try {
      proc = spawn(command, args, {
        cwd,
        env: {
          ...process.env,
          PYTHONUNBUFFERED: '1',
          PYTHONDONTWRITEBYTECODE: '1'
        }
      });
    } catch (err: any) {
      resolve({
        stdout: '',
        stderr: err?.message || 'Failed to spawn process',
        exitCode: 1,
        timedOut: false,
        durationMs: Date.now() - startTime
      });
      return;
    }

    const timer = setTimeout(() => {
      timedOut = true;
      try {
        proc.kill('SIGTERM');
        setTimeout(() => {
          try {
            proc.kill('SIGKILL');
          } catch {}
        }, 400);
      } catch {}
    }, timeoutMs);

    proc.stdout.on('data', (data: Buffer) => {
      stdout += data.toString();
    });

    proc.stderr.on('data', (data: Buffer) => {
      stderr += data.toString();
    });

    if (stdinContent) {
      try {
        proc.stdin.write(stdinContent);
        proc.stdin.end();
      } catch {}
    } else {
      try {
        proc.stdin.end();
      } catch {}
    }

    proc.on('close', (exitCode: number | null) => {
      clearTimeout(timer);
      resolve({
        stdout,
        stderr,
        exitCode,
        timedOut,
        durationMs: Date.now() - startTime
      });
    });

    proc.on('error', (err: any) => {
      clearTimeout(timer);
      resolve({
        stdout,
        stderr: stderr || err?.message || 'Process error',
        exitCode: 1,
        timedOut: false,
        durationMs: Date.now() - startTime
      });
    });
  });
}

/**
 * Core Code Judging Function
 */
export async function judgeCodeSubmission(req: CodeExecutionRequest): Promise<CodeExecutionResponse> {
  const {
    language,
    code,
    testCases = [],
    sqlSchema,
    expectedSqlOutput,
    timeLimitMs = 3000,
    submissionId
  } = req;

  // 1. Validate empty submission
  if (!code || typeof code !== 'string' || !code.trim()) {
    return {
      success: false,
      status: 'Empty Submission',
      message: 'Empty submission: Please write your solution before running or submitting.',
      totalTestCases: testCases.length,
      passedTestCases: 0,
      results: [],
      executionTimeMs: 0,
      submissionId
    };
  }

  // Create isolated temp directory for execution
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), `pm_judge_${Date.now()}_`));

  try {
    if (language === 'sql') {
      return await judgeSql(code, sqlSchema, expectedSqlOutput, timeLimitMs, submissionId, tempDir);
    } else if (language === 'python') {
      return await judgePython(code, testCases, timeLimitMs, submissionId, tempDir);
    } else if (language === 'c') {
      return await judgeC(code, testCases, timeLimitMs, submissionId, tempDir);
    } else if (language === 'java') {
      return await judgeJava(code, testCases, timeLimitMs, submissionId, tempDir);
    } else {
      return {
        success: false,
        status: 'Judge Error',
        message: `Unsupported programming language: '${language}'`,
        totalTestCases: testCases.length,
        passedTestCases: 0,
        results: [],
        executionTimeMs: 0,
        submissionId
      };
    }
  } catch (err: any) {
    return {
      success: false,
      status: 'Judge Error',
      message: `Internal Judge Error: ${err?.message || 'An unexpected error occurred during execution.'}`,
      totalTestCases: testCases.length,
      passedTestCases: 0,
      results: [],
      executionTimeMs: 0,
      submissionId
    };
  } finally {
    // Guaranteed cleanup of temp directory
    try {
      fs.rmSync(tempDir, { recursive: true, force: true });
    } catch {}
  }
}

/**
 * Python Judge Implementation:
 * - Compiles & validates syntax
 * - Evaluates each test case in a clean harness
 * - Writes judge output to JSON file so student print() statements never corrupt the protocol
 * - Properly extracts inputs whether passed as variables ("n = 6") or raw literals
 * - Enforces per-testcase execution timeouts
 */
async function judgePython(
  code: string,
  testCases: TestCasePayload[],
  timeLimitMs: number,
  submissionId?: string,
  tempDir: string = ''
): Promise<CodeExecutionResponse> {
  const scriptPath = path.join(tempDir, 'user_solution.py');
  fs.writeFileSync(scriptPath, code, 'utf8');

  // 1. Syntax & Indentation check
  const syntaxCheck = await runProcess('python3', ['-m', 'py_compile', scriptPath], tempDir, '', 2000);
  if (
    syntaxCheck.exitCode !== 0 ||
    syntaxCheck.stderr.includes('SyntaxError') ||
    syntaxCheck.stderr.includes('IndentationError')
  ) {
    return {
      success: false,
      status: 'Compilation Error',
      message: 'Compilation / Syntax Error in your Python code.',
      compileOutput: syntaxCheck.stderr.replace(new RegExp(scriptPath, 'g'), 'solution.py'),
      totalTestCases: testCases.length,
      passedTestCases: 0,
      results: [],
      executionTimeMs: syntaxCheck.durationMs,
      submissionId
    };
  }

  // 2. If no test cases are configured, run user code directly to verify execution
  if (testCases.length === 0) {
    const run = await runProcess('python3', ['-I', '-B', scriptPath], tempDir, '', timeLimitMs);
    if (run.timedOut) {
      return {
        success: false,
        status: 'Time Limit Exceeded',
        message: `Execution timed out after ${timeLimitMs}ms. Infinite loop detected.`,
        totalTestCases: 0,
        passedTestCases: 0,
        results: [],
        executionTimeMs: run.durationMs,
        submissionId
      };
    }
    if (run.exitCode !== 0) {
      return {
        success: false,
        status: 'Runtime Error',
        message: 'Runtime Error occurred during code execution.',
        compileOutput: run.stderr.replace(new RegExp(scriptPath, 'g'), 'solution.py'),
        totalTestCases: 0,
        passedTestCases: 0,
        results: [],
        executionTimeMs: run.durationMs,
        submissionId
      };
    }

    return {
      success: true,
      status: 'Accepted',
      message: 'Code executed cleanly with no runtime errors (no test cases were specified for this problem).',
      totalTestCases: 1,
      passedTestCases: 1,
      results: [
        {
          id: 'tc-standalone',
          status: 'Passed',
          actualOutput: run.stdout.trim(),
          executionTimeMs: run.durationMs
        }
      ],
      executionTimeMs: run.durationMs,
      submissionId
    };
  }

  // 3. Multi-test case independent evaluation
  // Runner script communicates via dedicated files (tc_input.json -> tc_output.json)
  const harnessPath = path.join(tempDir, 'harness.py');
  const harnessCode = `
import sys, json, ast, io, traceback, os

try:
    with open("tc_input.json", "r", encoding="utf-8") as f:
        tc_data = json.load(f)
    raw_input = tc_data.get("input", "")

    with open("user_solution.py", "r", encoding="utf-8") as f:
        user_code = f.read()

    # Parse AST to discover functions and classes
    user_ast = ast.parse(user_code)
    funcs = [n.name for n in user_ast.body if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))]
    classes = [n.name for n in user_ast.body if isinstance(n, ast.ClassDef)]

    target_func = None
    if funcs:
        target_func = funcs[-1] if len(funcs) > 1 else funcs[0]

    # Prepare scope
    scope = {}
    init_stdout = io.StringIO()
    old_stdout = sys.stdout
    old_stdin = sys.stdin

    # Execute user code safely capturing top-level prints
    try:
        sys.stdout = init_stdout
        sys.stdin = io.StringIO(raw_input)
        exec(user_code, scope)
    finally:
        sys.stdout = old_stdout
        sys.stdin = old_stdin

    actual_output = None
    call_error = None

    # Option A: Function invocation
    if target_func and target_func in scope and callable(scope[target_func]):
        func = scope[target_func]
        cleaned_input = raw_input.strip()
        args = []

        if "=" in cleaned_input and not cleaned_input.startswith(("{", "[", "(")):
            parts = cleaned_input.split(",")
            candidates = []
            for p in parts:
                if "=" in p:
                    candidates.append(p.split("=", 1)[1].strip())
                else:
                    candidates.append(p.strip())
        else:
            candidates = [cleaned_input] if cleaned_input else []

        for item in candidates:
            if not item: continue
            try:
                args.append(ast.literal_eval(item))
            except:
                if (item.startswith('"') and item.endswith('"')) or (item.startswith("'") and item.endswith("'")):
                    args.append(item[1:-1])
                else:
                    args.append(item)

        call_stdout = io.StringIO()
        try:
            sys.stdout = call_stdout
            sys.stdin = io.StringIO(raw_input)
            ret_val = func(*args)
        finally:
            sys.stdout = old_stdout
            sys.stdin = old_stdin

        if ret_val is not None:
            actual_output = str(ret_val)
        else:
            printed = call_stdout.getvalue().strip()
            actual_output = printed if printed else "None"

    # Option B: LeetCode Class Solution
    elif classes and "Solution" in scope:
        sol_class = scope["Solution"]
        sol_instance = sol_class()
        methods = [m for m in dir(sol_instance) if not m.startswith("_") and callable(getattr(sol_instance, m))]
        if methods:
            method = getattr(sol_instance, methods[0])
            cleaned_input = raw_input.strip()
            args = []
            if "=" in cleaned_input and not cleaned_input.startswith(("{", "[", "(")):
                parts = cleaned_input.split(",")
                for p in parts:
                    if "=" in p:
                        args.append(p.split("=", 1)[1].strip())
                    else:
                        args.append(p.strip())
            else:
                args = [cleaned_input] if cleaned_input else []

            parsed_args = []
            for item in args:
                try:
                    parsed_args.append(ast.literal_eval(item))
                except:
                    parsed_args.append(item)

            call_stdout = io.StringIO()
            try:
                sys.stdout = call_stdout
                sys.stdin = io.StringIO(raw_input)
                ret_val = method(*parsed_args)
            finally:
                sys.stdout = old_stdout
                sys.stdin = old_stdin

            if ret_val is not None:
                actual_output = str(ret_val)
            else:
                printed = call_stdout.getvalue().strip()
                actual_output = printed if printed else "None"

    # Option C: Direct script reading stdin or printing stdout
    if actual_output is None:
        actual_output = init_stdout.getvalue().strip()

    with open("tc_output.json", "w", encoding="utf-8") as f:
        json.dump({
            "status": "Success",
            "actual": actual_output,
            "error": ""
        }, f)

except Exception as e:
    with open("tc_output.json", "w", encoding="utf-8") as f:
        json.dump({
            "status": "Runtime Error",
            "error": traceback.format_exc(),
            "actual": ""
        }, f)
`;
  fs.writeFileSync(harnessPath, harnessCode, 'utf8');

  const results: TestCaseResult[] = [];
  let passedCount = 0;
  let totalDurationMs = 0;
  let hasRuntimeError = false;
  let hasTimeout = false;

  for (const tc of testCases) {
    const isHidden = tc.isHidden || false;
    const tcInputFile = path.join(tempDir, 'tc_input.json');
    const tcOutputFile = path.join(tempDir, 'tc_output.json');

    // Clean previous output file
    if (fs.existsSync(tcOutputFile)) {
      try {
        fs.unlinkSync(tcOutputFile);
      } catch {}
    }

    fs.writeFileSync(tcInputFile, JSON.stringify({ input: tc.input }), 'utf8');

    const run = await runProcess('python3', ['-I', '-B', harnessPath], tempDir, tc.input, timeLimitMs);
    totalDurationMs += run.durationMs;

    if (run.timedOut) {
      hasTimeout = true;
      results.push({
        id: tc.id,
        status: 'Time Limit Exceeded',
        input: isHidden ? '[Hidden Test Case]' : tc.input,
        expectedOutput: isHidden ? '[Hidden]' : tc.expectedOutput,
        executionTimeMs: timeLimitMs
      });
      continue;
    }

    let parsedResult: any = null;
    if (fs.existsSync(tcOutputFile)) {
      try {
        const outStr = fs.readFileSync(tcOutputFile, 'utf8');
        parsedResult = JSON.parse(outStr);
      } catch {}
    }

    if (!parsedResult || parsedResult.status === 'Runtime Error') {
      hasRuntimeError = true;
      const errTrace = parsedResult?.error || run.stderr || 'Runtime error during execution.';
      results.push({
        id: tc.id,
        status: 'Runtime Error',
        input: isHidden ? '[Hidden Test Case]' : tc.input,
        expectedOutput: isHidden ? '[Hidden]' : tc.expectedOutput,
        actualOutput: isHidden ? '[Hidden]' : '',
        error: errTrace.split('\n').slice(-4).join('\n'),
        executionTimeMs: run.durationMs
      });
      continue;
    }

    const actual = parsedResult.actual !== undefined && parsedResult.actual !== null ? String(parsedResult.actual) : '';
    const isMatch = compareOutputs(actual, tc.expectedOutput);

    if (isMatch) {
      passedCount++;
      results.push({
        id: tc.id,
        status: 'Passed',
        input: isHidden ? '[Hidden Test Case]' : tc.input,
        expectedOutput: isHidden ? '[Hidden]' : tc.expectedOutput,
        actualOutput: isHidden ? '[Hidden]' : actual,
        executionTimeMs: run.durationMs
      });
    } else {
      results.push({
        id: tc.id,
        status: 'Wrong Answer',
        input: isHidden ? '[Hidden Test Case]' : tc.input,
        expectedOutput: isHidden ? '[Hidden]' : tc.expectedOutput,
        actualOutput: isHidden ? '[Hidden]' : actual,
        executionTimeMs: run.durationMs
      });
    }
  }

  // Determine overall status based on actual test results
  let overallStatus: JudgeStatus = 'Accepted';
  if (hasTimeout) {
    overallStatus = 'Time Limit Exceeded';
  } else if (hasRuntimeError) {
    overallStatus = 'Runtime Error';
  } else if (passedCount !== testCases.length || testCases.length === 0) {
    overallStatus = 'Wrong Answer';
  }

  const isAccepted = overallStatus === 'Accepted' && passedCount === testCases.length && testCases.length > 0;

  return {
    success: isAccepted,
    status: overallStatus,
    message: isAccepted
      ? `Accepted! All ${testCases.length} test cases passed successfully.`
      : overallStatus === 'Wrong Answer'
      ? `Wrong Answer: ${passedCount}/${testCases.length} test cases passed.`
      : overallStatus === 'Time Limit Exceeded'
      ? `Time Limit Exceeded: Execution exceeded ${timeLimitMs}ms limit.`
      : `Runtime Error: Encountered unhandled exception during execution.`,
    totalTestCases: testCases.length,
    passedTestCases: passedCount,
    results,
    executionTimeMs: totalDurationMs,
    submissionId
  };
}

/**
 * C Language Judge Implementation using GCC
 */
async function judgeC(
  code: string,
  testCases: TestCasePayload[],
  timeLimitMs: number,
  submissionId?: string,
  tempDir: string = ''
): Promise<CodeExecutionResponse> {
  const srcPath = path.join(tempDir, 'solution.c');
  const binPath = path.join(tempDir, 'solution.out');

  let executableCode = code;

  // If user provided a function without main, inject driver
  if (!code.includes('main(') && !code.includes('main ()')) {
    if (code.includes('fib(') || code.includes('fib (')) {
      executableCode = `
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

${code}

int main() {
    int n;
    while (scanf("%d", &n) == 1) {
        printf("%d\\n", fib(n));
    }
    return 0;
}
`;
    } else if (code.includes('is_palindrome') || code.includes('isPalindrome')) {
      executableCode = `
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#include <string.h>
#include <ctype.h>

${code}

int main() {
    char buffer[2048];
    if (fgets(buffer, sizeof(buffer), stdin)) {
        buffer[strcspn(buffer, "\\r\\n")] = 0;
        char* p = buffer;
        if (*p == '"') { p++; p[strlen(p)-1] = 0; }
        printf("%s\\n", is_palindrome(p) ? "True" : "False");
    }
    return 0;
}
`;
    }
  }

  fs.writeFileSync(srcPath, executableCode, 'utf8');

  // Compile
  const comp = await runProcess('gcc', ['-O2', '-Wall', srcPath, '-o', binPath, '-lm'], tempDir, '', 5000);
  if (comp.exitCode !== 0) {
    return {
      success: false,
      status: 'Compilation Error',
      message: 'C Compilation Error. Please inspect syntax and types.',
      compileOutput: comp.stderr.replace(new RegExp(srcPath, 'g'), 'solution.c'),
      totalTestCases: testCases.length,
      passedTestCases: 0,
      results: [],
      executionTimeMs: comp.durationMs,
      submissionId
    };
  }

  // Execute test cases independently
  const results: TestCaseResult[] = [];
  let passedCount = 0;
  let totalDurationMs = 0;
  let hasTimeout = false;
  let hasRuntimeError = false;

  for (const tc of testCases) {
    const isHidden = tc.isHidden || false;

    // Sanitize input so both "n = 6" and "6" pass smoothly into stdin
    let cleanInput = tc.input;
    if (cleanInput.includes('=') && !cleanInput.includes('{')) {
      cleanInput = cleanInput.split('=').pop()?.trim() || cleanInput;
    }

    const run = await runProcess(binPath, [], tempDir, cleanInput + '\n', timeLimitMs);
    totalDurationMs += run.durationMs;

    if (run.timedOut) {
      hasTimeout = true;
      results.push({
        id: tc.id,
        status: 'Time Limit Exceeded',
        input: isHidden ? '[Hidden Test Case]' : tc.input,
        expectedOutput: isHidden ? '[Hidden]' : tc.expectedOutput,
        executionTimeMs: timeLimitMs
      });
      continue;
    }

    if (run.exitCode !== 0) {
      hasRuntimeError = true;
      results.push({
        id: tc.id,
        status: 'Runtime Error',
        input: isHidden ? '[Hidden Test Case]' : tc.input,
        expectedOutput: isHidden ? '[Hidden]' : tc.expectedOutput,
        error: run.stderr || `Process exited with code ${run.exitCode}`,
        executionTimeMs: run.durationMs
      });
      continue;
    }

    const actual = run.stdout.trim();
    const isMatch = compareOutputs(actual, tc.expectedOutput);

    if (isMatch) {
      passedCount++;
      results.push({
        id: tc.id,
        status: 'Passed',
        input: isHidden ? '[Hidden Test Case]' : tc.input,
        expectedOutput: isHidden ? '[Hidden]' : tc.expectedOutput,
        actualOutput: isHidden ? '[Hidden]' : actual,
        executionTimeMs: run.durationMs
      });
    } else {
      results.push({
        id: tc.id,
        status: 'Wrong Answer',
        input: isHidden ? '[Hidden Test Case]' : tc.input,
        expectedOutput: isHidden ? '[Hidden]' : tc.expectedOutput,
        actualOutput: isHidden ? '[Hidden]' : actual,
        executionTimeMs: run.durationMs
      });
    }
  }

  let overallStatus: JudgeStatus = 'Accepted';
  if (hasTimeout) overallStatus = 'Time Limit Exceeded';
  else if (hasRuntimeError) overallStatus = 'Runtime Error';
  else if (passedCount !== testCases.length || testCases.length === 0) overallStatus = 'Wrong Answer';

  const isAccepted = overallStatus === 'Accepted' && passedCount === testCases.length && testCases.length > 0;

  return {
    success: isAccepted,
    status: overallStatus,
    message: isAccepted
      ? `Accepted! All ${testCases.length} test cases passed successfully.`
      : overallStatus === 'Wrong Answer'
      ? `Wrong Answer: ${passedCount}/${testCases.length} test cases passed.`
      : overallStatus === 'Time Limit Exceeded'
      ? `Time Limit Exceeded: Execution timed out.`
      : `Runtime Error: Process failed during test execution.`,
    totalTestCases: testCases.length,
    passedTestCases: passedCount,
    results,
    executionTimeMs: totalDurationMs,
    submissionId
  };
}

/**
 * Java Language Judge Implementation using OpenJDK javac and java
 */
async function judgeJava(
  code: string,
  testCases: TestCasePayload[],
  timeLimitMs: number,
  submissionId?: string,
  tempDir: string = ''
): Promise<CodeExecutionResponse> {
  const classMatch = code.match(/(?:public\s+)?class\s+([A-Za-z0-9_]+)/);
  const className = classMatch ? classMatch[1] : 'Solution';

  let executableCode = code;

  // If no main method, inject driver
  if (!code.includes('static void main') && !code.includes('static public void main')) {
    const lastBrace = code.lastIndexOf('}');
    if (lastBrace !== -1) {
      const driver = `
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        while (sc.hasNextLine()) {
            String line = sc.nextLine().trim();
            if (line.isEmpty()) continue;
            try {
                String cleaned = line.contains("=") ? line.substring(line.indexOf("=") + 1).trim() : line;
                try {
                    int n = Integer.parseInt(cleaned.replaceAll("[^0-9\\\\-]", ""));
                    // Try calling static fib or solve
                    java.lang.reflect.Method[] methods = ${className}.class.getDeclaredMethods();
                    for (java.lang.reflect.Method m : methods) {
                        if (m.getName().equals("main")) continue;
                        if (java.lang.reflect.Modifier.isStatic(m.getModifiers())) {
                            Object res = m.invoke(null, n);
                            System.out.println(res);
                            break;
                        }
                    }
                } catch (NumberFormatException nfe) {
                    System.out.println(cleaned);
                }
            } catch (Exception e) {
                // Ignore
            }
        }
    }
`;
      executableCode = code.slice(0, lastBrace) + driver + code.slice(lastBrace);
    }
  }

  const srcPath = path.join(tempDir, `${className}.java`);
  fs.writeFileSync(srcPath, executableCode, 'utf8');

  // Compile
  const comp = await runProcess('javac', ['-encoding', 'UTF-8', srcPath], tempDir, '', 6000);
  if (comp.exitCode !== 0) {
    return {
      success: false,
      status: 'Compilation Error',
      message: 'Java Compilation Error. Please check syntax, classes, and types.',
      compileOutput: comp.stderr.replace(new RegExp(srcPath, 'g'), `${className}.java`),
      totalTestCases: testCases.length,
      passedTestCases: 0,
      results: [],
      executionTimeMs: comp.durationMs,
      submissionId
    };
  }

  // Execute test cases
  const results: TestCaseResult[] = [];
  let passedCount = 0;
  let totalDurationMs = 0;
  let hasTimeout = false;
  let hasRuntimeError = false;

  for (const tc of testCases) {
    const isHidden = tc.isHidden || false;
    const run = await runProcess('java', ['-cp', tempDir, className], tempDir, tc.input + '\n', timeLimitMs);
    totalDurationMs += run.durationMs;

    if (run.timedOut) {
      hasTimeout = true;
      results.push({
        id: tc.id,
        status: 'Time Limit Exceeded',
        input: isHidden ? '[Hidden Test Case]' : tc.input,
        expectedOutput: isHidden ? '[Hidden]' : tc.expectedOutput,
        executionTimeMs: timeLimitMs
      });
      continue;
    }

    if (run.exitCode !== 0) {
      hasRuntimeError = true;
      results.push({
        id: tc.id,
        status: 'Runtime Error',
        input: isHidden ? '[Hidden Test Case]' : tc.input,
        expectedOutput: isHidden ? '[Hidden]' : tc.expectedOutput,
        error: run.stderr || `JVM exited with code ${run.exitCode}`,
        executionTimeMs: run.durationMs
      });
      continue;
    }

    const actual = run.stdout.trim();
    const isMatch = compareOutputs(actual, tc.expectedOutput);

    if (isMatch) {
      passedCount++;
      results.push({
        id: tc.id,
        status: 'Passed',
        input: isHidden ? '[Hidden Test Case]' : tc.input,
        expectedOutput: isHidden ? '[Hidden]' : tc.expectedOutput,
        actualOutput: isHidden ? '[Hidden]' : actual,
        executionTimeMs: run.durationMs
      });
    } else {
      results.push({
        id: tc.id,
        status: 'Wrong Answer',
        input: isHidden ? '[Hidden Test Case]' : tc.input,
        expectedOutput: isHidden ? '[Hidden]' : tc.expectedOutput,
        actualOutput: isHidden ? '[Hidden]' : actual,
        executionTimeMs: run.durationMs
      });
    }
  }

  let overallStatus: JudgeStatus = 'Accepted';
  if (hasTimeout) overallStatus = 'Time Limit Exceeded';
  else if (hasRuntimeError) overallStatus = 'Runtime Error';
  else if (passedCount !== testCases.length || testCases.length === 0) overallStatus = 'Wrong Answer';

  const isAccepted = overallStatus === 'Accepted' && passedCount === testCases.length && testCases.length > 0;

  return {
    success: isAccepted,
    status: overallStatus,
    message: isAccepted
      ? `Accepted! All ${testCases.length} test cases passed successfully.`
      : overallStatus === 'Wrong Answer'
      ? `Wrong Answer: ${passedCount}/${testCases.length} test cases passed.`
      : overallStatus === 'Time Limit Exceeded'
      ? `Time Limit Exceeded: Java execution timed out.`
      : `Runtime Error: Java exception thrown during execution.`,
    totalTestCases: testCases.length,
    passedTestCases: passedCount,
    results,
    executionTimeMs: totalDurationMs,
    submissionId
  };
}

/**
 * SQL Judge Implementation using Python's in-memory SQLite3
 */
async function judgeSql(
  query: string,
  schema?: SqlSchemaPayload,
  expectedRows?: Record<string, any>[],
  timeLimitMs: number = 3000,
  submissionId?: string,
  tempDir: string = ''
): Promise<CodeExecutionResponse> {
  const runnerScript = path.join(tempDir, 'sql_runner.py');
  const runnerCode = `
import sys, json, sqlite3, traceback

try:
    with open("sql_input.json", "r", encoding="utf-8") as f:
        data = json.load(f)
    schema = data.get("schema")
    user_query = data.get("query", "").strip()

    conn = sqlite3.connect(":memory:")
    cursor = conn.cursor()

    # Build schema if provided
    if schema:
        table_name = schema["tableName"]
        cols = schema["columns"]
        cols_def = ", ".join([f"{c['name']} {c['type']}" for c in cols])
        cursor.execute(f"CREATE TABLE {table_name} ({cols_def});")

        rows = schema.get("rows", [])
        if rows:
            placeholders = ", ".join(["?"] * len(cols))
            col_names = [c["name"] for c in cols]
            row_tuples = [tuple(r.get(c, None) for c in col_names) for r in rows]
            cursor.executemany(f"INSERT INTO {table_name} VALUES ({placeholders});", row_tuples)
            conn.commit()

    # Execute user query
    cursor.execute(user_query)
    
    col_names = [desc[0] for desc in cursor.description] if cursor.description else []
    raw_rows = cursor.fetchall()
    
    result_rows = []
    for r in raw_rows:
        result_rows.append(dict(zip(col_names, r)))

    with open("sql_output.json", "w", encoding="utf-8") as f:
        json.dump({
            "status": "Success",
            "rows": result_rows,
            "rowCount": len(result_rows)
        }, f)

except sqlite3.OperationalError as oe:
    with open("sql_output.json", "w", encoding="utf-8") as f:
        json.dump({
            "status": "SqlError",
            "error": f"SQL Operational Error: {str(oe)}"
        }, f)
except Exception as e:
    with open("sql_output.json", "w", encoding="utf-8") as f:
        json.dump({
            "status": "RuntimeError",
            "error": traceback.format_exc()
        }, f)
`;
  fs.writeFileSync(runnerScript, runnerCode, 'utf8');

  const inputPath = path.join(tempDir, 'sql_input.json');
  const outputPath = path.join(tempDir, 'sql_output.json');

  fs.writeFileSync(
    inputPath,
    JSON.stringify({
      schema,
      query
    }),
    'utf8'
  );

  const run = await runProcess('python3', ['-I', '-B', runnerScript], tempDir, '', timeLimitMs);

  if (run.timedOut) {
    return {
      success: false,
      status: 'Time Limit Exceeded',
      message: `SQL execution timed out after ${timeLimitMs}ms.`,
      totalTestCases: 1,
      passedTestCases: 0,
      results: [
        {
          id: 'sql-tc-1',
          status: 'Time Limit Exceeded',
          executionTimeMs: timeLimitMs
        }
      ],
      executionTimeMs: timeLimitMs,
      submissionId
    };
  }

  let parsed: any = null;
  if (fs.existsSync(outputPath)) {
    try {
      parsed = JSON.parse(fs.readFileSync(outputPath, 'utf8'));
    } catch {}
  }

  if (!parsed || parsed.status === 'SqlError') {
    const errMsg = parsed?.error || run.stderr || 'SQL Syntax Error in query.';
    return {
      success: false,
      status: 'Compilation Error',
      message: errMsg,
      compileOutput: errMsg,
      totalTestCases: 1,
      passedTestCases: 0,
      results: [
        {
          id: 'sql-tc-1',
          status: 'Runtime Error',
          error: errMsg,
          executionTimeMs: run.durationMs
        }
      ],
      executionTimeMs: run.durationMs,
      submissionId
    };
  }

  if (parsed.status === 'RuntimeError') {
    return {
      success: false,
      status: 'Runtime Error',
      message: 'Runtime Error during SQL query execution.',
      compileOutput: parsed.error,
      totalTestCases: 1,
      passedTestCases: 0,
      results: [
        {
          id: 'sql-tc-1',
          status: 'Runtime Error',
          error: parsed.error,
          executionTimeMs: run.durationMs
        }
      ],
      executionTimeMs: run.durationMs,
      submissionId
    };
  }

  // Compare actual output rows with expected output rows
  const actualRows: Record<string, any>[] = parsed.rows || [];
  let isMatch = false;

  if (expectedRows && expectedRows.length > 0) {
    if (actualRows.length === expectedRows.length) {
      isMatch = actualRows.every((aRow, idx) => {
        const eRow = expectedRows[idx];
        const aKeys = Object.keys(aRow);
        const eKeys = Object.keys(eRow);
        if (aKeys.length !== eKeys.length) return false;

        return eKeys.every((ek) => {
          const ak = aKeys.find((k) => k.toLowerCase() === ek.toLowerCase());
          if (!ak) return false;
          return compareOutputs(aRow[ak], eRow[ek]);
        });
      });
    }
  } else {
    isMatch = actualRows.length > 0;
  }

  const actualDisplay = JSON.stringify(actualRows, null, 2);
  const expectedDisplay = JSON.stringify(expectedRows || [], null, 2);

  return {
    success: isMatch,
    status: isMatch ? 'Accepted' : 'Wrong Answer',
    message: isMatch
      ? 'Accepted! SQL query executed and accurately matched expected dataset.'
      : 'Wrong Answer: Query result set does not match the expected dataset.',
    totalTestCases: 1,
    passedTestCases: isMatch ? 1 : 0,
    results: [
      {
        id: 'sql-tc-1',
        status: isMatch ? 'Passed' : 'Wrong Answer',
        expectedOutput: expectedDisplay,
        actualOutput: actualDisplay,
        executionTimeMs: run.durationMs
      }
    ],
    executionTimeMs: run.durationMs,
    submissionId
  };
}
