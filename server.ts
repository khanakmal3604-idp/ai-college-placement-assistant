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
  evaluateInterviewSessionAI,
  evaluateTurnAI,
  solveDoubtConversationalAI,
  generateConversationalTurnAI
} from './server/voiceInterview';
import {
  generateCompanyAssistantResponse,
  generateCompanyPracticeQuestionsAI
} from './server/companyPrepAi';
import {
  generateProjectMentorResponse,
  reviewProjectCodeAI,
  generateProjectPortfolioAi
} from './server/projectBuilderAi';

import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '15mb' }));

  // POST /api/extract-pdf-text - Server-side PDF & Resume text extractor fallback
  app.post('/api/extract-pdf-text', async (req, res) => {
    res.setHeader('Content-Type', 'application/json');

    try {
      const { fileBase64, fileName } = req.body || {};
      if (!fileBase64 || typeof fileBase64 !== 'string') {
        return res.status(400).json({
          success: false,
          error: 'No document data provided.'
        });
      }

      const cleanBase64 = fileBase64.replace(/^data:[^;]+;base64,/, '');
      const buffer = Buffer.from(cleanBase64, 'base64');

      if (buffer.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Uploaded document is empty (0 bytes).'
        });
      }

      // Check for PDF magic bytes: %PDF (0x25 0x50 0x44 0x46)
      const isPdfMagic =
        buffer.length >= 4 &&
        buffer[0] === 0x25 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x44 &&
        buffer[3] === 0x46;

      // If it is NOT a binary PDF (e.g., text .cv or plain text resume), decode as UTF-8
      if (!isPdfMagic) {
        const rawText = buffer.toString('utf-8');
        // Validate if it's readable text
        const printableChars = rawText.replace(/[\r\n\t]/g, '').slice(0, 500);
        const isMostlyText = printableChars.length > 0 && !/[\x00-\x08\x0E-\x1F]/.test(printableChars);

        if (isMostlyText && rawText.trim().length >= 10) {
          const trimmed = rawText.trim();
          return res.status(200).json({
            success: true,
            text: trimmed,
            pageCount: 1,
            wordCount: trimmed.split(/\s+/).filter(Boolean).length,
            characterCount: trimmed.length
          });
        }
      }

      // 1. Try legacy PDF.js extraction on server
      try {
        const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
        const uint8Array = new Uint8Array(buffer);
        const loadingTask = pdfjs.getDocument({
          data: uint8Array,
          useSystemFonts: true,
          disableFontFace: true
        });

        const pdf = await loadingTask.promise;
        const numPages = pdf.numPages;
        const pageTextPromises: Promise<string>[] = [];

        for (let pageNum = 1; pageNum <= numPages; pageNum++) {
          pageTextPromises.push(
            (async () => {
              try {
                const page = await pdf.getPage(pageNum);
                const textContent = await page.getTextContent();
                const pageStr = textContent.items
                  .map((item: any) => ('str' in item ? item.str : ''))
                  .join(' ');
                return pageStr.trim();
              } catch {
                return '';
              }
            })()
          );
        }

        const pageTexts = await Promise.all(pageTextPromises);
        const combined = pageTexts.filter(Boolean).join('\n\n--- Page Break ---\n\n').trim();

        if (combined.length >= 10) {
          return res.status(200).json({
            success: true,
            text: combined,
            pageCount: numPages,
            wordCount: combined.split(/\s+/).filter(Boolean).length,
            characterCount: combined.length
          });
        }
      } catch (pdfErr) {
        console.warn('Server PDF.js parse notice, trying Gemini multimodal OCR:', pdfErr);
      }

      // 2. High-precision Gemini Multimodal OCR fallback for scanned or complex PDFs
      if (process.env.GEMINI_API_KEY) {
        const ai = new GoogleGenAI();
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: [
            {
              role: 'user',
              parts: [
                {
                  inlineData: {
                    mimeType: 'application/pdf',
                    data: cleanBase64
                  }
                },
                {
                  text: 'Extract and transcribe all text from this resume document completely and accurately. Preserve all sections (Candidate Name, Contact Details, Education, Branch/Major, CGPA, Technical Skills, Projects with descriptions and technologies, Work Experience, Certifications). Return only the extracted plain text without commentary.'
                }
              ]
            }
          ]
        });

        const geminiText = response.text?.trim() || '';
        if (geminiText.length >= 10) {
          return res.status(200).json({
            success: true,
            text: geminiText,
            pageCount: 1,
            wordCount: geminiText.split(/\s+/).filter(Boolean).length,
            characterCount: geminiText.length
          });
        }
      }

      return res.status(400).json({
        success: false,
        error: 'No readable text could be extracted from this document.'
      });
    } catch (err: any) {
      console.error('Server document extraction error:', err);
      return res.status(500).json({
        success: false,
        error: 'Server failed to process document.',
        details: err?.message
      });
    }
  });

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

  // POST /api/company-hub/chat - Company-specific AI prep assistant
  app.post('/api/company-hub/chat', async (req, res) => {
    res.setHeader('Content-Type', 'application/json');

    try {
      const { companyId, companyName, messages, studentContext } = req.body || {};

      if (!companyId || !companyName || !Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Please provide companyId, companyName, and at least one message.',
        });
      }

      const result = await generateCompanyAssistantResponse(
        companyId,
        companyName,
        messages,
        studentContext
      );

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error: any) {
      console.error('Server company assistant error:', error);
      return res.status(500).json({
        success: false,
        error: 'Unable to generate company preparation advice.',
        details: error?.message,
      });
    }
  });

  // POST /api/company-hub/generate-questions - On-demand AI practice question generator
  app.post('/api/company-hub/generate-questions', async (req, res) => {
    res.setHeader('Content-Type', 'application/json');

    try {
      const { companyId, topic, difficulty = 'Medium' } = req.body || {};

      if (!companyId || !topic) {
        return res.status(400).json({
          success: false,
          error: 'Please provide companyId and topic.',
        });
      }

      const questions = await generateCompanyPracticeQuestionsAI(companyId, topic, difficulty);

      return res.status(200).json({
        success: true,
        questions,
      });
    } catch (error: any) {
      console.error('Server company question generation error:', error);
      return res.status(500).json({
        success: false,
        error: 'Unable to generate questions at this time.',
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

  // POST /api/voice-interview/conversational-turn - Real-time human-like voice conversational turn
  app.post('/api/voice-interview/conversational-turn', async (req, res) => {
    res.setHeader('Content-Type', 'application/json');

    try {
      const payload = req.body || {};
      const result = await generateConversationalTurnAI(payload);
      return res.status(200).json({
        success: true,
        ...result
      });
    } catch (error: any) {
      console.error('Server conversational turn error:', error);
      return res.status(500).json({
        success: false,
        error: error?.message || 'Failed to process conversational voice turn'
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

  // POST /api/voice-interview/evaluate-turn - Real-time conversational answer evaluation
  app.post('/api/voice-interview/evaluate-turn', async (req, res) => {
    res.setHeader('Content-Type', 'application/json');

    try {
      const payload = req.body || {};
      const evaluation = await evaluateTurnAI(payload);
      return res.status(200).json({
        success: true,
        evaluation
      });
    } catch (error: any) {
      console.error('Server turn evaluation error:', error);
      return res.status(500).json({
        success: false,
        error: error?.message || 'Failed to evaluate turn'
      });
    }
  });

  // POST /api/voice-interview/doubt-solve - Interactive conversational placement tutor
  app.post('/api/voice-interview/doubt-solve', async (req, res) => {
    res.setHeader('Content-Type', 'application/json');

    try {
      const payload = req.body || {};
      const doubtResponse = await solveDoubtConversationalAI(payload);
      return res.status(200).json({
        success: true,
        doubtResponse
      });
    } catch (error: any) {
      console.error('Server doubt solving error:', error);
      return res.status(500).json({
        success: false,
        error: error?.message || 'Failed to solve doubt'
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

  // ==========================================
  // AI Project Recommendation & Builder Endpoints
  // ==========================================

  // POST /api/project-builder/chat - Project Mentor Chat
  app.post('/api/project-builder/chat', async (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    try {
      const result = await generateProjectMentorResponse(req.body || {});
      return res.status(200).json(result);
    } catch (error: any) {
      console.error('Server project builder mentor chat error:', error);
      return res.status(500).json({ error: error?.message || 'Failed to generate mentor response' });
    }
  });

  // POST /api/project-builder/review-code - Code Review, Debugger & Tests
  app.post('/api/project-builder/review-code', async (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    try {
      const result = await reviewProjectCodeAI(req.body || {});
      return res.status(200).json(result);
    } catch (error: any) {
      console.error('Server project builder code review error:', error);
      return res.status(500).json({ error: error?.message || 'Failed to review code' });
    }
  });

  // POST /api/project-builder/generate-portfolio - ATS Resume Bullets & Portfolio Output
  app.post('/api/project-builder/generate-portfolio', async (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    try {
      const result = await generateProjectPortfolioAi(req.body || {});
      return res.status(200).json(result);
    } catch (error: any) {
      console.error('Server project builder portfolio generation error:', error);
      return res.status(500).json({ error: error?.message || 'Failed to generate portfolio' });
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

