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
 * Normalize output string for comparison:
 * Trims leading/trailing whitespace, converts CRLF to LF, and handles boolean/number representation.
 */
function normalizeOutput(val: any): string {
  if (val === null || val === undefined) return '';
  const str = String(val).replace(/\r\n/g, '\n').trim();
  // Normalize boolean strings like True/true
  if (str.toLowerCase() === 'true') return 'true';
  if (str.toLowerCase() === 'false') return 'false';
  return str;
}

/**
 * Compare two outputs for equality
 */
function compareOutputs(actual: string, expected: string): boolean {
  const normActual = normalizeOutput(actual);
  const normExpected = normalizeOutput(expected);

  if (normActual === normExpected) return true;

  // Try numeric comparison if applicable
  const numActual = Number(normActual);
  const numExpected = Number(normExpected);
  if (!isNaN(numActual) && !isNaN(numExpected) && normActual !== '' && normExpected !== '') {
    return Math.abs(numActual - numExpected) < 1e-6;
  }

  // Try line-by-line comparison ignoring trailing line spaces
  const actualLines = normActual.split('\n').map((l) => l.trimEnd());
  const expectedLines = normExpected.split('\n').map((l) => l.trimEnd());
  if (actualLines.length === expectedLines.length) {
    return actualLines.every((l, i) => l === expectedLines[i]);
  }

  return false;
}

/**
 * Execute a child process with a hard timeout and captured stdio
 */
function runProcess(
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
        }, 500);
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
        message: `Unsupported language: '${language}'`,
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
 * Python Judge Implementation
 */
async function judgePython(
  code: string,
  testCases: TestCasePayload[],
  timeLimitMs: number,
  submissionId?: string,
  tempDir: string = ''
): Promise<CodeExecutionResponse> {
  // Check Python compiler availability
  const pyCheck = await runProcess('python3', ['--version'], tempDir, '', 1000);
  if (pyCheck.exitCode !== 0) {
    return {
      success: false,
      status: 'Judge Error',
      message: 'Python runtime (python3) is not available on this host environment.',
      totalTestCases: testCases.length,
      passedTestCases: 0,
      results: [],
      executionTimeMs: 0,
      submissionId
    };
  }

  // 1. Syntax check
  const scriptPath = path.join(tempDir, 'user_solution.py');
  fs.writeFileSync(scriptPath, code, 'utf8');

  const syntaxCheck = await runProcess('python3', ['-m', 'py_compile', scriptPath], tempDir, '', 2000);
  if (syntaxCheck.exitCode !== 0 || syntaxCheck.stderr.includes('SyntaxError') || syntaxCheck.stderr.includes('IndentationError')) {
    return {
      success: true,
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

  // 2. Execute test cases
  if (testCases.length === 0) {
    // Run standalone script without test cases
    const run = await runProcess('python3', ['-I', '-B', scriptPath], tempDir, '', timeLimitMs);
    if (run.timedOut) {
      return {
        success: true,
        status: 'Time Limit Exceeded',
        message: `Execution timed out after ${timeLimitMs}ms. Check for infinite loops.`,
        totalTestCases: 0,
        passedTestCases: 0,
        results: [],
        executionTimeMs: run.durationMs,
        submissionId
      };
    }
    if (run.exitCode !== 0) {
      return {
        success: true,
        status: 'Runtime Error',
        message: 'Runtime Error during execution.',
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
      message: 'Code executed successfully without errors.',
      totalTestCases: 1,
      passedTestCases: 1,
      results: [
        {
          id: 'tc-main',
          status: 'Passed',
          actualOutput: run.stdout.trim(),
          executionTimeMs: run.durationMs
        }
      ],
      executionTimeMs: run.durationMs,
      submissionId
    };
  }

  // Multi-test case runner harness
  const results: TestCaseResult[] = [];
  let passedCount = 0;
  let totalDurationMs = 0;
  let overallStatus: JudgeStatus = 'Accepted';

  // Build a test harness script that runs all test cases safely
  const harnessPath = path.join(tempDir, 'harness.py');
  const harnessCode = `
import sys, json, ast, traceback

# Read user code
with open("user_solution.py", "r", encoding="utf-8") as f:
    user_code = f.read()

# Parse functions in user code
user_ast = ast.parse(user_code)
functions = [n.name for n in ast.walk(user_ast) if isinstance(n, ast.FunctionDef)]
target_func_name = functions[0] if functions else None

test_cases = json.loads(sys.stdin.read())
results = []

for tc in test_cases:
    tc_id = tc["id"]
    raw_input = tc.get("input", "")
    expected = tc.get("expectedOutput", "")
    
    scope = {}
    try:
        exec(user_code, scope)
    except Exception as e:
        results.append({
            "id": tc_id,
            "status": "Runtime Error",
            "error": traceback.format_exc(),
            "actualOutput": ""
        })
        continue

    # Attempt calling the primary function if available
    try:
        if target_func_name and target_func_name in scope and callable(scope[target_func_name]):
            func = scope[target_func_name]
            # Try parsing input as Python literal or string argument
            args = []
            if raw_input.strip():
                try:
                    parsed_val = ast.literal_eval(raw_input)
                    if isinstance(parsed_val, tuple):
                        args = list(parsed_val)
                    else:
                        args = [parsed_val]
                except:
                    # Clean input string without wrapping quotes
                    clean_str = raw_input.strip()
                    if (clean_str.startswith('"') and clean_str.endswith('"')) or (clean_str.startswith("'") and clean_str.endswith("'")):
                        clean_str = clean_str[1:-1]
                    args = [clean_str]

            output_val = func(*args)
            actual_str = str(output_val)
        else:
            # Standalone execution via stdout
            actual_str = ""

        results.append({
            "id": tc_id,
            "status": "Success",
            "actualOutput": actual_str,
            "error": ""
        })
    except Exception as e:
        results.append({
            "id": tc_id,
            "status": "Runtime Error",
            "error": traceback.format_exc(),
            "actualOutput": ""
        })

print(json.dumps(results))
`;
  fs.writeFileSync(harnessPath, harnessCode, 'utf8');

  const tcPayload = JSON.stringify(testCases);
  const run = await runProcess('python3', ['-I', '-B', harnessPath], tempDir, tcPayload, timeLimitMs);

  totalDurationMs = run.durationMs;

  if (run.timedOut) {
    return {
      success: true,
      status: 'Time Limit Exceeded',
      message: `Execution timed out after ${timeLimitMs}ms. Infinite loop detected.`,
      totalTestCases: testCases.length,
      passedTestCases: 0,
      results: testCases.map((tc) => ({
        id: tc.id,
        status: 'Time Limit Exceeded',
        input: tc.isHidden ? '[Hidden Test Case]' : tc.input,
        expectedOutput: tc.isHidden ? '[Hidden]' : tc.expectedOutput,
        executionTimeMs: timeLimitMs
      })),
      executionTimeMs: timeLimitMs,
      submissionId
    };
  }

  if (run.exitCode !== 0) {
    // Harness runtime error
    return {
      success: true,
      status: 'Runtime Error',
      message: 'Runtime Error while executing user code.',
      compileOutput: run.stderr,
      totalTestCases: testCases.length,
      passedTestCases: 0,
      results: [],
      executionTimeMs: run.durationMs,
      submissionId
    };
  }

  let parsedResults: any[] = [];
  try {
    parsedResults = JSON.parse(run.stdout);
  } catch {
    return {
      success: false,
      status: 'Judge Error',
      message: 'Failed to parse judge output.',
      totalTestCases: testCases.length,
      passedTestCases: 0,
      results: [],
      executionTimeMs: run.durationMs,
      submissionId
    };
  }

  parsedResults.forEach((res) => {
    const origTc = testCases.find((tc) => tc.id === res.id);
    const expected = origTc?.expectedOutput || '';
    const actual = res.actualOutput || '';
    const isHidden = origTc?.isHidden || false;

    if (res.status === 'Runtime Error') {
      results.push({
        id: res.id,
        status: 'Runtime Error',
        input: isHidden ? '[Hidden Test Case]' : origTc?.input,
        expectedOutput: isHidden ? '[Hidden]' : expected,
        actualOutput: isHidden ? '[Hidden]' : actual,
        error: res.error ? res.error.split('\n').slice(-3).join('\n') : 'Runtime error',
        executionTimeMs: Math.round(totalDurationMs / testCases.length)
      });
      if (overallStatus === 'Accepted') overallStatus = 'Runtime Error';
    } else {
      const isMatch = compareOutputs(actual, expected);
      if (isMatch) {
        passedCount++;
        results.push({
          id: res.id,
          status: 'Passed',
          input: isHidden ? '[Hidden Test Case]' : origTc?.input,
          expectedOutput: isHidden ? '[Hidden]' : expected,
          actualOutput: isHidden ? '[Hidden]' : actual,
          executionTimeMs: Math.round(totalDurationMs / testCases.length)
        });
      } else {
        results.push({
          id: res.id,
          status: 'Wrong Answer',
          input: isHidden ? '[Hidden Test Case]' : origTc?.input,
          expectedOutput: isHidden ? '[Hidden]' : expected,
          actualOutput: isHidden ? '[Hidden]' : actual,
          executionTimeMs: Math.round(totalDurationMs / testCases.length)
        });
        if (overallStatus === 'Accepted') overallStatus = 'Wrong Answer';
      }
    }
  });

  return {
    success: true,
    status: overallStatus,
    message:
      overallStatus === 'Accepted'
        ? `Accepted! All ${testCases.length} test cases passed successfully.`
        : overallStatus === 'Wrong Answer'
        ? `Wrong Answer: ${passedCount}/${testCases.length} test cases passed.`
        : `Runtime Error: encountered exception during execution.`,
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
    data = json.loads(sys.stdin.read())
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
    
    # Map to dictionary list
    result_rows = []
    for r in raw_rows:
        result_rows.append(dict(zip(col_names, r)))

    print(json.dumps({
        "status": "Success",
        "rows": result_rows,
        "rowCount": len(result_rows)
    }))

except sqlite3.OperationalError as oe:
    print(json.dumps({
        "status": "SqlError",
        "error": f"SQL Error: {str(oe)}"
    }))
except Exception as e:
    print(json.dumps({
        "status": "RuntimeError",
        "error": traceback.format_exc()
    }))
`;
  fs.writeFileSync(runnerScript, runnerCode, 'utf8');

  const payload = JSON.stringify({
    schema,
    query
  });

  const run = await runProcess('python3', ['-I', '-B', runnerScript], tempDir, payload, timeLimitMs);

  if (run.timedOut) {
    return {
      success: true,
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

  let parsed: any;
  try {
    parsed = JSON.parse(run.stdout);
  } catch {
    return {
      success: true,
      status: 'Compilation Error',
      message: 'SQL execution failed to parse or produced an invalid response.',
      compileOutput: run.stderr || run.stdout,
      totalTestCases: 1,
      passedTestCases: 0,
      results: [],
      executionTimeMs: run.durationMs,
      submissionId
    };
  }

  if (parsed.status === 'SqlError') {
    return {
      success: true,
      status: 'Compilation Error',
      message: parsed.error,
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

  if (parsed.status === 'RuntimeError') {
    return {
      success: true,
      status: 'Runtime Error',
      message: 'Runtime Error occurred during query execution.',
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
      // Check each row: compare key-values case-insensitively for keys
      isMatch = actualRows.every((aRow, idx) => {
        const eRow = expectedRows[idx];
        const aKeys = Object.keys(aRow);
        const eKeys = Object.keys(eRow);
        if (aKeys.length !== eKeys.length) return false;

        // Check values
        return eKeys.every((ek) => {
          // Find matching key in actual row (case insensitive)
          const ak = aKeys.find((k) => k.toLowerCase() === ek.toLowerCase());
          if (!ak) return false;
          return compareOutputs(aRow[ak], eRow[ek]);
        });
      });
    }
  } else {
    // If no specific expectedRows given, verify non-empty successful query
    isMatch = actualRows.length > 0;
  }

  const actualDisplay = JSON.stringify(actualRows, null, 2);
  const expectedDisplay = JSON.stringify(expectedRows || [], null, 2);

  return {
    success: true,
    status: isMatch ? 'Accepted' : 'Wrong Answer',
    message: isMatch
      ? 'Accepted! SQL query executed and matched expected result dataset.'
      : 'Wrong Answer: Query result set does not match the expected output.',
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
  // Check GCC availability
  const gccCheck = await runProcess('gcc', ['--version'], tempDir, '', 1000);
  if (gccCheck.exitCode !== 0) {
    return {
      success: false,
      status: 'Judge Error',
      message: 'GCC compiler (gcc) is not available on this host environment.',
      totalTestCases: testCases.length,
      passedTestCases: 0,
      results: [],
      executionTimeMs: 0,
      submissionId
    };
  }

  const srcPath = path.join(tempDir, 'solution.c');
  const binPath = path.join(tempDir, 'solution.out');
  fs.writeFileSync(srcPath, code, 'utf8');

  // Compile
  const comp = await runProcess('gcc', ['-O2', '-Wall', srcPath, '-o', binPath], tempDir, '', 4000);
  if (comp.exitCode !== 0) {
    return {
      success: true,
      status: 'Compilation Error',
      message: 'C Compilation Error. Please review syntax, types, and headers.',
      compileOutput: comp.stderr.replace(new RegExp(srcPath, 'g'), 'solution.c'),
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
  let overallStatus: JudgeStatus = 'Accepted';

  for (const tc of testCases) {
    const isHidden = tc.isHidden || false;
    const run = await runProcess(binPath, [], tempDir, tc.input + '\n', timeLimitMs);
    totalDurationMs += run.durationMs;

    if (run.timedOut) {
      results.push({
        id: tc.id,
        status: 'Time Limit Exceeded',
        input: isHidden ? '[Hidden Test Case]' : tc.input,
        expectedOutput: isHidden ? '[Hidden]' : tc.expectedOutput,
        executionTimeMs: timeLimitMs
      });
      if (overallStatus === 'Accepted') overallStatus = 'Time Limit Exceeded';
      continue;
    }

    if (run.exitCode !== 0) {
      results.push({
        id: tc.id,
        status: 'Runtime Error',
        input: isHidden ? '[Hidden Test Case]' : tc.input,
        expectedOutput: isHidden ? '[Hidden]' : tc.expectedOutput,
        error: run.stderr || `Exited with status ${run.exitCode}`,
        executionTimeMs: run.durationMs
      });
      if (overallStatus === 'Accepted') overallStatus = 'Runtime Error';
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
      if (overallStatus === 'Accepted') overallStatus = 'Wrong Answer';
    }
  }

  return {
    success: true,
    status: overallStatus,
    message:
      overallStatus === 'Accepted'
        ? `Accepted! All ${testCases.length} test cases passed successfully.`
        : `Wrong Answer: ${passedCount}/${testCases.length} test cases passed.`,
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
  // Check javac & java availability
  const javacCheck = await runProcess('javac', ['--version'], tempDir, '', 1000);
  if (javacCheck.exitCode !== 0) {
    return {
      success: false,
      status: 'Judge Error',
      message: 'Java compiler (javac) is not available on this host environment.',
      totalTestCases: testCases.length,
      passedTestCases: 0,
      results: [],
      executionTimeMs: 0,
      submissionId
    };
  }

  // Detect public class name or default to Solution
  const classMatch = code.match(/public\s+class\s+([A-Za-z0-9_]+)/);
  const className = classMatch ? classMatch[1] : 'Solution';

  let executableCode = code;
  if (!code.includes('static void main') && !code.includes('static public void main')) {
    const lastBrace = code.lastIndexOf('}');
    if (lastBrace !== -1) {
      const methodMatch = code.match(/public\s+static\s+([A-Za-z0-9_<>[\]]+)\s+([A-Za-z0-9_]+)\s*\(([^)]*)\)/);
      if (methodMatch) {
        const returnType = methodMatch[1];
        const methodName = methodMatch[2];
        const driver = `
    public static void main(String[] args) {
        java.util.Scanner sc = new java.util.Scanner(System.in);
        while (sc.hasNextLine()) {
            String line = sc.nextLine().trim();
            if (line.isEmpty()) continue;
            try {
                String cleaned = line.contains("=") ? line.substring(line.indexOf("=") + 1).trim() : line;
                ${
                  returnType === 'int'
                    ? `int n = Integer.parseInt(cleaned.replaceAll("[^0-9\\\\-]", "")); System.out.println(${methodName}(n));`
                    : `System.out.println(${methodName}(cleaned));`
                }
            } catch (Exception e) {
                // Ignore parse errors
            }
        }
    }
`;
        executableCode = code.slice(0, lastBrace) + driver + code.slice(lastBrace);
      }
    }
  }

  const srcPath = path.join(tempDir, `${className}.java`);
  fs.writeFileSync(srcPath, executableCode, 'utf8');

  // Compile
  const comp = await runProcess('javac', [srcPath], tempDir, '', 5000);
  if (comp.exitCode !== 0) {
    return {
      success: true,
      status: 'Compilation Error',
      message: 'Java Compilation Error. Check syntax, imports, and class structure.',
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
  let overallStatus: JudgeStatus = 'Accepted';

  for (const tc of testCases) {
    const isHidden = tc.isHidden || false;
    const run = await runProcess('java', ['-Xmx128M', '-cp', tempDir, className], tempDir, tc.input + '\n', timeLimitMs);
    totalDurationMs += run.durationMs;

    if (run.timedOut) {
      results.push({
        id: tc.id,
        status: 'Time Limit Exceeded',
        input: isHidden ? '[Hidden Test Case]' : tc.input,
        expectedOutput: isHidden ? '[Hidden]' : tc.expectedOutput,
        executionTimeMs: timeLimitMs
      });
      if (overallStatus === 'Accepted') overallStatus = 'Time Limit Exceeded';
      continue;
    }

    if (run.exitCode !== 0) {
      results.push({
        id: tc.id,
        status: 'Runtime Error',
        input: isHidden ? '[Hidden Test Case]' : tc.input,
        expectedOutput: isHidden ? '[Hidden]' : tc.expectedOutput,
        error: run.stderr || `Java exited with error code ${run.exitCode}`,
        executionTimeMs: run.durationMs
      });
      if (overallStatus === 'Accepted') overallStatus = 'Runtime Error';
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
      if (overallStatus === 'Accepted') overallStatus = 'Wrong Answer';
    }
  }

  return {
    success: true,
    status: overallStatus,
    message:
      overallStatus === 'Accepted'
        ? `Accepted! All ${testCases.length} test cases passed successfully.`
        : `Wrong Answer: ${passedCount}/${testCases.length} test cases passed.`,
    totalTestCases: testCases.length,
    passedTestCases: passedCount,
    results,
    executionTimeMs: totalDurationMs,
    submissionId
  };
}
