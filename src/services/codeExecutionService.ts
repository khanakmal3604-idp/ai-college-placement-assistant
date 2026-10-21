import {
  TestCasePayload,
  SqlSchemaPayload,
  CodeExecutionRequest,
  CodeExecutionResponse,
  JudgeLanguage
} from '../../server/codeJudge';

export class CodeExecutionService {
  /**
   * Execute code or SQL query against real backend judge
   */
  static async execute(req: {
    language: JudgeLanguage;
    code: string;
    testCases?: TestCasePayload[];
    sqlSchema?: SqlSchemaPayload;
    expectedSqlOutput?: Record<string, any>[];
    timeLimitMs?: number;
    submissionId?: string;
  }): Promise<CodeExecutionResponse> {
    const submissionId = req.submissionId || `sub-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

    // Client-side validation: reject empty code immediately without calling backend
    if (!req.code || !req.code.trim()) {
      return {
        success: false,
        status: 'Empty Submission',
        message: 'Empty submission: Please write your solution before running or submitting.',
        totalTestCases: req.testCases?.length || 0,
        passedTestCases: 0,
        results: [],
        executionTimeMs: 0,
        submissionId
      };
    }

    try {
      const response = await fetch('/api/execute-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...req,
          submissionId
        })
      });

      if (!response.ok) {
        let errMessage = `Execution service responded with HTTP ${response.status}.`;
        try {
          const errData = await response.json();
          if (errData?.message) errMessage = errData.message;
        } catch {}

        return {
          success: false,
          status: 'Judge Error',
          message: errMessage,
          totalTestCases: req.testCases?.length || 0,
          passedTestCases: 0,
          results: [],
          executionTimeMs: 0,
          submissionId
        };
      }

      const result: CodeExecutionResponse = await response.json();
      return result;
    } catch (networkError: any) {
      console.error('Code execution network error:', networkError);
      return {
        success: false,
        status: 'Judge Error',
        message: 'Backend code execution service is temporarily unreachable. Please ensure the server is running.',
        totalTestCases: req.testCases?.length || 0,
        passedTestCases: 0,
        results: [],
        executionTimeMs: 0,
        submissionId
      };
    }
  }
}
