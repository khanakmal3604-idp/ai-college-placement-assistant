/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ResumeUpload } from './components/ResumeUpload';
import { AiResumeAnalysis } from './components/AiResumeAnalysis';
import { TargetJobSection } from './components/TargetJobSection';
import { JobDescriptionSection } from './components/JobDescriptionSection';
import { AnalyzeSection } from './components/AnalyzeSection';
import { ResultsDashboard } from './components/ResultsDashboard';
import { AiPreparationPlanSection } from './components/AiPreparationPlan';
import { Footer } from './components/Footer';
import { SAMPLE_PRESETS, generateDynamicMockAnalysis } from './data/mockData';
import { generatePreparationPlan } from './services/recommendationService';
import { InterviewPreparationPage } from './components/InterviewPreparationPage';
import { UploadedFileMeta, PlacementAnalysisResult, SampleProfilePreset, ResumeAiAnalysis as ResumeAiAnalysisType } from './types';
import { Sparkles, MessageSquareCode } from 'lucide-react';

function MainAppContent() {
  // Page Navigation State ('dashboard' | 'interview')
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'interview'>('dashboard');

  // Input states
  const [uploadedFile, setUploadedFile] = useState<UploadedFileMeta | null>({
    name: 'Aarav_Sharma_BTech_CSE_Resume.pdf',
    size: 148200,
    type: 'application/pdf',
    lastModified: Date.now(),
    extractedText: SAMPLE_PRESETS[0].extractedText || ''
  });
  const [extractedText, setExtractedText] = useState<string>(SAMPLE_PRESETS[0].extractedText || '');
  const [company, setCompany] = useState<string>('Google');
  const [role, setRole] = useState<string>('Software Development Engineer (Campus Graduate)');
  const [jobDescription, setJobDescription] = useState<string>(SAMPLE_PRESETS[0].jobDescription);

  // Gemini AI Resume Analysis states
  const [aiAnalysis, setAiAnalysis] = useState<ResumeAiAnalysisType | null>(
    SAMPLE_PRESETS[0].aiAnalysis || null
  );
  const [isAiAnalyzing, setIsAiAnalyzing] = useState<boolean>(false);
  const [aiAnalysisError, setAiAnalysisError] = useState<string | null>(null);

  // Validation & Loading states
  const [resumeError, setResumeError] = useState<string | null>(null);
  const [jdError, setJdError] = useState<string | null>(null);
  const [matchJobError, setMatchJobError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<number>(0);
  const [loadingMessage, setLoadingMessage] = useState<string>('Comparing your resume with the job description...');

  // Results state
  const [result, setResult] = useState<PlacementAnalysisResult | null>(SAMPLE_PRESETS[0].result);

  // Phase 6: AI Preparation Plan derived from candidate skills, missing skills, target role/company
  const preparationPlan = React.useMemo(() => {
    if (!result) return null;
    return generatePreparationPlan(
      {
        candidateName: aiAnalysis?.candidateName || uploadedFile?.name,
        skills: aiAnalysis?.skills || result.strongSkills.map((s) => s.name),
        education: aiAnalysis?.education,
        projects: aiAnalysis?.projects,
        workExperience: aiAnalysis?.workExperience,
        certifications: aiAnalysis?.certifications,
        extractedResumeText: extractedText || uploadedFile?.extractedText,
      },
      {
        targetCompany: company || result.targetCompany,
        targetRole: role || result.targetRole,
        jobDescription: jobDescription,
        missingSkills: result.missingSkills,
        strongSkills: result.strongSkills,
        overallMatchScore: result.overallScore,
      },
      result.isDemoPreview ?? true
    );
  }, [result, aiAnalysis, uploadedFile, extractedText, company, role, jobDescription]);

  // Ref to results section for smooth scrolling
  const resultsRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

  // Gemini Resume Analysis API handler
  const analyzeResumeWithGemini = useCallback(async (text: string) => {
    if (!text || text.trim().length < 10) {
      setAiAnalysis(null);
      setIsAiAnalyzing(false);
      return;
    }

    setIsAiAnalyzing(true);
    setAiAnalysisError(null);

    const abortController = new AbortController();
    const timeoutId = setTimeout(() => {
      abortController.abort();
    }, 30000);

    try {
      const response = await fetch('/api/analyze-resume', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ resumeText: text }),
        signal: abortController.signal,
      });

      clearTimeout(timeoutId);

      const rawText = await response.text();
      let data: any = null;

      if (rawText && typeof rawText === 'string') {
        const trimmed = rawText.trim();
        if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
          try {
            data = JSON.parse(trimmed);
          } catch (jsonParseErr) {
            console.warn('Response was not valid JSON:', jsonParseErr);
          }
        }
      }

      if (response.ok && data && data.success && data.analysis) {
        setAiAnalysis(data.analysis);
        setAiAnalysisError(null);
        return;
      }

      const errorMessage =
        data?.error ||
        'Gemini is temporarily unavailable. Your resume text was extracted successfully.';
      setAiAnalysisError(errorMessage);
    } catch (err: any) {
      clearTimeout(timeoutId);
      console.error('Error in analyzeResumeWithGemini:', err);

      setAiAnalysisError(
        'Gemini is temporarily unavailable. Your resume text was extracted successfully.'
      );
    } finally {
      clearTimeout(timeoutId);
      setIsAiAnalyzing(false);
    }
  }, []);

  // Preset Selection Handler
  const handleSelectPreset = (preset: SampleProfilePreset) => {
    setUploadedFile({
      name: preset.resumeFileName,
      size: preset.resumeFileSize,
      type: 'application/pdf',
      lastModified: Date.now(),
      extractedText: preset.extractedText || ''
    });
    setExtractedText(preset.extractedText || '');
    setCompany(preset.company);
    setRole(preset.role);
    setJobDescription(preset.jobDescription);
    setResult(preset.result);
    setAiAnalysis(preset.aiAnalysis || null);
    setAiAnalysisError(null);
    setMatchJobError(null);
    setResumeError(null);
    setJdError(null);

    // Smooth scroll down to results
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  // Sample JD shortcut
  const handleLoadSampleJD = (type: 'sde' | 'da' | 'fe') => {
    const preset = type === 'sde' ? SAMPLE_PRESETS[0] : type === 'da' ? SAMPLE_PRESETS[1] : SAMPLE_PRESETS[2];
    setCompany(preset.company);
    setRole(preset.role);
    setJobDescription(preset.jobDescription);
    setJdError(null);
    setMatchJobError(null);
  };

  // Form Reset
  const handleReset = () => {
    setUploadedFile(null);
    setExtractedText('');
    setCompany('');
    setRole('');
    setJobDescription('');
    setResult(null);
    setAiAnalysis(null);
    setAiAnalysisError(null);
    setMatchJobError(null);
    setIsAiAnalyzing(false);
    setResumeError(null);
    setJdError(null);
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Re-Analyze / Edit Inputs
  const handleReAnalyze = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Handle new uploaded PDF extraction completion -> trigger Gemini analysis
  const handleExtractedTextUpdate = (text: string) => {
    setExtractedText(text);
    setMatchJobError(null);
    if (text && text.trim().length >= 10) {
      analyzeResumeWithGemini(text);
    } else {
      setAiAnalysis(null);
    }
  };

  // Main Real Gemini Job Matching Workflow (Phase 5)
  const performJobMatchWithGemini = async () => {
    let hasError = false;

    // STEP 1: Verify resume uploaded & text extracted
    const textToUse = extractedText || uploadedFile?.extractedText || '';
    if (!uploadedFile || textToUse.trim().length < 10) {
      setResumeError('Please upload your resume in PDF format or select a sample profile.');
      hasError = true;
    } else {
      setResumeError(null);
    }

    // STEP 2: Verify job description entered
    if (!jobDescription || jobDescription.trim().length < 20) {
      setJdError('Please paste the target job description (minimum 20 characters).');
      hasError = true;
    } else {
      setJdError(null);
    }

    if (hasError) return;

    // STEP 3: Send resume information and job description to Gemini in ONE request
    setIsLoading(true);
    setLoadingStep(0);
    setLoadingMessage('Comparing your resume with the job description...');
    setMatchJobError(null);

    // Progress counter for visual feedback during deep analysis
    let stepCount = 0;
    const progressTimer = setInterval(() => {
      stepCount = (stepCount + 1) % 4;
      setLoadingStep(stepCount);
    }, 1200);

    const abortController = new AbortController();
    const timeoutId = setTimeout(() => {
      abortController.abort();
    }, 30000);

    try {
      const response = await fetch('/api/match-job', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          resumeText: textToUse,
          jobDescription,
          company: company.trim() || 'Campus Placement',
          role: role.trim() || 'Software Engineering / Campus Graduate',
          resumeFileName: uploadedFile?.name || 'Resume.pdf',
        }),
        signal: abortController.signal,
      });

      clearTimeout(timeoutId);
      clearInterval(progressTimer);

      const rawText = await response.text();
      let data: any = null;

      if (rawText && typeof rawText === 'string') {
        const trimmed = rawText.trim();
        if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
          try {
            data = JSON.parse(trimmed);
          } catch (jsonErr) {
            console.warn('Response was not valid JSON:', jsonErr);
          }
        }
      }

      if (response.ok && data && data.success && data.result) {
        setResult(data.result);
        setMatchJobError(null);
        setIsLoading(false);

        // Smooth scroll to results
        setTimeout(() => {
          resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 200);
        return;
      }

      const errorMessage =
        data?.error ||
        'Job matching is temporarily unavailable. Your resume text is still available. Please try again.';
      setMatchJobError(errorMessage);
    } catch (err: any) {
      clearTimeout(timeoutId);
      clearInterval(progressTimer);
      console.error('Error in performJobMatchWithGemini:', err);

      setMatchJobError(
        'Job matching is temporarily unavailable. Your resume text is still available. Please try again.'
      );
    } finally {
      clearTimeout(timeoutId);
      clearInterval(progressTimer);
      setIsLoading(false);
    }
  };

  // If user navigated to the dedicated Interview Preparation Page
  if (currentPage === 'interview') {
    return (
      <div id="placement-assistant-app" className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
        <Header
          onSelectPreset={handleSelectPreset}
          presets={SAMPLE_PRESETS}
          onReset={handleReset}
          hasActiveResult={!!result}
          currentPage={currentPage}
          onNavigate={setCurrentPage}
        />
        <InterviewPreparationPage
          onBackToDashboard={() => setCurrentPage('dashboard')}
          targetCompany={company}
          targetRole={role}
          jobDescription={jobDescription}
          uploadedFile={uploadedFile}
          aiAnalysis={aiAnalysis}
          extractedText={extractedText}
          onUpdateTargetInfo={(newCompany, newRole, newJd) => {
            setCompany(newCompany);
            setRole(newRole);
            setJobDescription(newJd);
          }}
        />
        <Footer />
      </div>
    );
  }

  return (
    <div id="placement-assistant-app" className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
      
      {/* Header with Navigation */}
      <Header
        onSelectPreset={handleSelectPreset}
        presets={SAMPLE_PRESETS}
        onReset={handleReset}
        hasActiveResult={!!result}
        currentPage={currentPage}
        onNavigate={setCurrentPage}
      />

      {/* Hero Section */}
      <HeroSection onLoadQuickDemo={() => handleSelectPreset(SAMPLE_PRESETS[0])} />

      {/* Dedicated Interview Prep Callout Banner */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm border border-indigo-700/40">
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300 shrink-0">
              <MessageSquareCode className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-sm font-bold text-white">
                  Dedicated AI Interview Preparation Page
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-400/20 text-indigo-200 border border-indigo-400/30">
                  Phase 7 Ready
                </span>
              </div>
              <p className="text-xs text-indigo-200/80">
                Practice tailored questions across Python, SQL, ML, DSA, and HR/Behavioral rounds.
              </p>
            </div>
          </div>

          <button
            type="button"
            id="btn-launch-interview-page"
            onClick={() => setCurrentPage('interview')}
            className="inline-flex items-center space-x-2 px-4 py-2 text-xs font-bold text-indigo-900 bg-white hover:bg-indigo-50 rounded-xl shadow-xs transition-colors shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Open Interview Page</span>
          </button>
        </div>
      </div>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Form Inputs Grid */}
        <div ref={formRef} className="space-y-6">
          
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Placement Profile & Target Role Configuration
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Provide your candidate resume and target company specifications
              </p>
            </div>
            
            {/* Quick Demo Button */}
            <button
              id="btn-quick-fill-google"
              type="button"
              onClick={() => handleSelectPreset(SAMPLE_PRESETS[0])}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Load Google SDE Preset</span>
            </button>
          </div>

          {/* Section 1: Resume Upload & Text Extraction */}
          <ResumeUpload
            uploadedFile={uploadedFile}
            extractedText={extractedText}
            onFileSelect={(file) => {
              setUploadedFile(file);
              if (file) setResumeError(null);
            }}
            onExtractedTextChange={handleExtractedTextUpdate}
            error={resumeError}
          />

          {/* Section 1.5: AI Resume Analysis (Phase 4 Gemini Integration) */}
          {(uploadedFile || isAiAnalyzing || aiAnalysis || aiAnalysisError) && (
            <AiResumeAnalysis
              analysis={aiAnalysis}
              isLoading={isAiAnalyzing}
              error={aiAnalysisError}
              onRetry={() => analyzeResumeWithGemini(extractedText)}
              extractedTextLength={extractedText.length}
            />
          )}

          {/* Section 2: Target Job Details */}
          <TargetJobSection
            company={company}
            role={role}
            onCompanyChange={setCompany}
            onRoleChange={setRole}
          />

          {/* Section 3: Job Description Textarea */}
          <JobDescriptionSection
            jobDescription={jobDescription}
            onJobDescriptionChange={(val) => {
              setJobDescription(val);
              if (val.trim().length >= 20) setJdError(null);
            }}
            onLoadSampleJD={handleLoadSampleJD}
            error={jdError}
          />

          {/* Section 4: Analyze Action Button & Progress */}
          <AnalyzeSection
            onAnalyze={performJobMatchWithGemini}
            isLoading={isLoading}
            loadingStep={loadingStep}
            loadingMessage={loadingMessage}
            hasResume={!!uploadedFile && ((extractedText && extractedText.trim().length > 0) || !!uploadedFile.extractedText)}
            hasJobDescription={!!jobDescription && jobDescription.trim().length >= 20}
            errorMessage={matchJobError}
            onRetry={performJobMatchWithGemini}
          />

        </div>

        {/* Section 5: Results Dashboard */}
        <div ref={resultsRef} className="pt-4 space-y-8">
          {result && (
            <ResultsDashboard
              result={result}
              onReAnalyze={handleReAnalyze}
            />
          )}

          {/* Section 6: AI Preparation Plan & Recommendations (Phase 6) */}
          {preparationPlan && (
            <AiPreparationPlanSection plan={preparationPlan} />
          )}
        </div>

      </main>

      {/* Footer */}
      <Footer />

    </div>
  );

}

export default function App() {
  return (
    <ThemeProvider>
      <MainAppContent />
    </ThemeProvider>
  );
}

