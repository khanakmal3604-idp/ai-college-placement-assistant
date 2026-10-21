import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { parseResumeWithGemini, matchResumeToJobDescriptionWithGemini } from './server/geminiParser';
import { generateCopilotResponse } from './server/copilotChat';
import { generateResumeWithAi, enhanceResumeSectionWithAi } from './server/resumeBuilder';
import { judgeCodeSubmission } from './server/codeJudge';
import {
  generateInterviewQuestionsAI,
  generateFollowUpQuestionAI,
  evaluateInterviewSessionAI
} from './server/voiceInterview';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // POST /api/analyze-resume - Server-side Gemini Resume Analyzer
  app.post('/api/analyze-resume', async (req, res) => {
    // Always set JSON content-type header
    res.setHeader('Content-Type', 'application/json');

    try {
      const { resumeText } = req.body || {};

      if (!resumeText || typeof resumeText !== 'string' || resumeText.trim().length < 5) {
        return res.status(400).json({
          success: false,
          error: 'Please provide valid extracted resume text.'
        });
      }

      const analysis = await parseResumeWithGemini(resumeText);

      return res.status(200).json({
        success: true,
        analysis
      });
    } catch (error: any) {
      console.error('Server resume analysis error:', error);
      const isRateLimited =
        error?.status === 429 ||
        String(error?.message || '').toLowerCase().includes('quota') ||
        String(error?.message || '').toLowerCase().includes('429') ||
        String(error?.message || '').toLowerCase().includes('resource_exhausted');

      const userMessage = isRateLimited
        ? 'Gemini API rate limit reached. Please wait a few seconds and click Retry. Your extracted resume text remains saved.'
        : 'Gemini is temporarily unavailable. Your resume text was extracted successfully.';

      return res.status(isRateLimited ? 429 : 503).json({
        success: false,
        error: userMessage,
        details: error?.message,
      });
    }
  });

  // POST /api/match-job - Server-side Gemini Job Alignment & Match Analyzer
  app.post('/api/match-job', async (req, res) => {
    res.setHeader('Content-Type', 'application/json');

    try {
      const { resumeText, jobDescription, company, role, resumeFileName } = req.body || {};

      if (!resumeText || typeof resumeText !== 'string' || resumeText.trim().length < 5) {
        return res.status(400).json({
          success: false,
          error: 'Please provide valid extracted resume text before matching.',
        });
      }

      if (!jobDescription || typeof jobDescription !== 'string' || jobDescription.trim().length < 10) {
        return res.status(400).json({
          success: false,
          error: 'Please provide a valid job description to match against.',
        });
      }

      const result = await matchResumeToJobDescriptionWithGemini(
        resumeText,
        jobDescription,
        company,
        role,
        resumeFileName
      );

      return res.status(200).json({
        success: true,
        result,
      });
    } catch (error: any) {
      console.error('Server job match analysis error:', error);
      const isRateLimited =
        error?.status === 429 ||
        String(error?.message || '').toLowerCase().includes('quota') ||
        String(error?.message || '').toLowerCase().includes('429') ||
        String(error?.message || '').toLowerCase().includes('resource_exhausted');

      const userMessage = isRateLimited
        ? 'Gemini API rate limit reached. Please wait a few seconds and click Retry Analysis. Your resume text remains saved.'
        : 'Gemini is temporarily unavailable for job matching. Your resume text remains saved. Please try again.';

      return res.status(isRateLimited ? 429 : 503).json({
        success: false,
        error: userMessage,
        details: error?.message,
      });
    }
  });

  // POST /api/copilot-chat - Placement AI Copilot conversational assistant
  app.post('/api/copilot-chat', async (req, res) => {
    res.setHeader('Content-Type', 'application/json');

    try {
      const { messages, studentContext } = req.body || {};

      if (!Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Please provide at least one message in the chat history.',
        });
      }

      const result = await generateCopilotResponse(messages, studentContext);

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error: any) {
      console.error('Server copilot chat error:', error);
      const isRateLimited =
        error?.status === 429 ||
        String(error?.message || '').toLowerCase().includes('quota') ||
        String(error?.message || '').toLowerCase().includes('429') ||
        String(error?.message || '').toLowerCase().includes('resource_exhausted');

      const userMessage = isRateLimited
        ? 'Gemini API rate limit reached. Please wait a few seconds and try again, or continue with offline guidance.'
        : 'Gemini Copilot is temporarily unavailable. Offline contextual advice is available.';

      return res.status(isRateLimited ? 429 : 500).json({
        success: false,
        error: userMessage,
        details: error?.message,
      });
    }
  });

  // POST /api/generate-resume - Server-side Gemini AI Resume Builder
  app.post('/api/generate-resume', async (req, res) => {
    res.setHeader('Content-Type', 'application/json');

    try {
      const { mode = 'details', payload = {} } = req.body || {};

      if (mode === 'prompt' && (!payload.prompt || typeof payload.prompt !== 'string' || payload.prompt.trim().length < 5)) {
        return res.status(400).json({
          success: false,
          error: 'Please describe the resume you wish to generate with at least a few keywords or details.',
        });
      }

      if (mode === 'improve' && (!payload.existingResumeText || typeof payload.existingResumeText !== 'string' || payload.existingResumeText.trim().length < 10)) {
        return res.status(400).json({
          success: false,
          error: 'Please provide existing resume text to enhance.',
        });
      }

      const resume = await generateResumeWithAi(mode, payload);

      return res.status(200).json({
        success: true,
        resume,
      });
    } catch (error: any) {
      console.error('Server resume generation error:', error);
      return res.status(500).json({
        success: false,
        error: 'Unable to complete resume generation. Please try again.',
        details: error?.message,
      });
    }
  });

  // POST /api/enhance-resume-section - Single Section AI Polish
  app.post('/api/enhance-resume-section', async (req, res) => {
    res.setHeader('Content-Type', 'application/json');

    try {
      const { sectionType, content, context } = req.body || {};

      if (!sectionType || !content) {
        return res.status(400).json({
          success: false,
          error: 'Missing sectionType or content to polish.',
        });
      }

      const result = await enhanceResumeSectionWithAi(sectionType, content, context);

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error: any) {
      console.error('Server resume section enhance error:', error);
      return res.status(500).json({
        success: false,
        error: 'Unable to enhance section at this moment.',
        details: error?.message,
      });
    }
  });

  // POST /api/execute-code - Real, isolated code execution and test judging
  app.post('/api/execute-code', async (req, res) => {
    res.setHeader('Content-Type', 'application/json');

    try {
      const payload = req.body || {};
      const result = await judgeCodeSubmission(payload);
      return res.status(200).json(result);
    } catch (error: any) {
      console.error('Server code judge error:', error);
      return res.status(500).json({
        success: false,
        status: 'Judge Error',
        message: 'Internal execution service error.',
        totalTestCases: 0,
        passedTestCases: 0,
        results: [],
        executionTimeMs: 0
      });
    }
  });

  // POST /api/voice-interview/questions - Dynamic role-tailored questions
  app.post('/api/voice-interview/questions', async (req, res) => {
    res.setHeader('Content-Type', 'application/json');

    try {
      const config = req.body || {};
      const questions = await generateInterviewQuestionsAI(config);
      return res.status(200).json({
        success: true,
        questions
      });
    } catch (error: any) {
      console.error('Server voice interview questions error:', error);
      return res.status(500).json({
        success: false,
        error: error?.message || 'Failed to generate interview questions'
      });
    }
  });

  // POST /api/voice-interview/follow-up - Interactive follow-up probe
  app.post('/api/voice-interview/follow-up', async (req, res) => {
    res.setHeader('Content-Type', 'application/json');

    try {
      const { previousQuestion, candidateAnswer, config } = req.body || {};
      const followUp = await generateFollowUpQuestionAI(previousQuestion, candidateAnswer, config);
      return res.status(200).json({
        success: true,
        followUp
      });
    } catch (error: any) {
      console.error('Server voice interview follow-up error:', error);
      return res.status(500).json({
        success: false,
        error: error?.message || 'Failed to generate follow-up question'
      });
    }
  });

  // POST /api/voice-interview/evaluate - Generate comprehensive performance report
  app.post('/api/voice-interview/evaluate', async (req, res) => {
    res.setHeader('Content-Type', 'application/json');

    try {
      const { config, questions, answers, candidateName, totalDurationSeconds } = req.body || {};
      const report = await evaluateInterviewSessionAI(
        config,
        questions || [],
        answers || [],
        candidateName || 'Candidate',
        totalDurationSeconds || 0
      );
      return res.status(200).json({
        success: true,
        report
      });
    } catch (error: any) {
      console.error('Server voice interview evaluation error:', error);
      return res.status(500).json({
        success: false,
        error: error?.message || 'Failed to generate interview evaluation'
      });
    }
  });

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.json({
      status: 'ok',
      hasApiKey: !!process.env.GEMINI_API_KEY,
      timestamp: new Date().toISOString()
    });
  });

  // Vite middleware for development & Static serving in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

