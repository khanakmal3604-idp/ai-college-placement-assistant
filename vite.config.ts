import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, Plugin } from 'vite';

function apiResumePlugin(): Plugin {
  return {
    name: 'api-resume-plugin',
    configureServer(server) {
      server.middlewares.use('/api/analyze-resume', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: false, error: 'Method Not Allowed' }));
          return;
        }

        let rawBody = '';
        req.on('data', (chunk) => {
          rawBody += chunk;
        });

        req.on('end', async () => {
          res.setHeader('Content-Type', 'application/json');
          try {
            let body: any = {};
            try {
              body = JSON.parse(rawBody || '{}');
            } catch {
              res.statusCode = 400;
              res.end(JSON.stringify({ success: false, error: 'Invalid JSON request body' }));
              return;
            }

            const resumeText = body?.resumeText;
            if (!resumeText || typeof resumeText !== 'string' || resumeText.trim().length < 5) {
              res.statusCode = 400;
              res.end(JSON.stringify({ success: false, error: 'Please provide valid extracted resume text.' }));
              return;
            }

            const { parseResumeWithGemini } = await import('./server/geminiParser');
            const analysis = await parseResumeWithGemini(resumeText);

            res.statusCode = 200;
            res.end(JSON.stringify({ success: true, analysis }));
          } catch (err: any) {
            console.error('[Vite Plugin] Gemini error:', err);
            res.statusCode = 503;
            res.end(
              JSON.stringify({
                success: false,
                error: 'Gemini is temporarily unavailable. Your resume text was extracted successfully.',
                details: err?.message,
              })
            );
          }
        });
      });

      server.middlewares.use('/api/match-job', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: false, error: 'Method Not Allowed' }));
          return;
        }

        let rawBody = '';
        req.on('data', (chunk) => {
          rawBody += chunk;
        });

        req.on('end', async () => {
          res.setHeader('Content-Type', 'application/json');
          try {
            let body: any = {};
            try {
              body = JSON.parse(rawBody || '{}');
            } catch {
              res.statusCode = 400;
              res.end(JSON.stringify({ success: false, error: 'Invalid JSON request body' }));
              return;
            }

            const { resumeText, jobDescription, company, role, resumeFileName } = body || {};

            if (!resumeText || typeof resumeText !== 'string' || resumeText.trim().length < 5) {
              res.statusCode = 400;
              res.end(JSON.stringify({ success: false, error: 'Please provide valid extracted resume text.' }));
              return;
            }

            if (!jobDescription || typeof jobDescription !== 'string' || jobDescription.trim().length < 10) {
              res.statusCode = 400;
              res.end(JSON.stringify({ success: false, error: 'Please provide a valid job description.' }));
              return;
            }

            const { matchResumeToJobDescriptionWithGemini } = await import('./server/geminiParser');
            const result = await matchResumeToJobDescriptionWithGemini(
              resumeText,
              jobDescription,
              company || '',
              role || '',
              resumeFileName || 'Resume.pdf'
            );

            res.statusCode = 200;
            res.end(JSON.stringify({ success: true, result }));
          } catch (err: any) {
            console.error('[Vite Plugin] Gemini Job Match error:', err);
            res.statusCode = 503;
            res.end(
              JSON.stringify({
                success: false,
                error: 'Gemini is temporarily unavailable for job matching. Please try again.',
                details: err?.message,
              })
            );
          }
        });
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), apiResumePlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
