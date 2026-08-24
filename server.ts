import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { parseResumeWithGemini, matchResumeToJobDescriptionWithGemini } from './server/geminiParser';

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

