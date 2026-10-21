/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthScreen } from './components/AuthScreen';
import { Sidebar } from './components/Sidebar';
import { TopNavbar } from './components/TopNavbar';
import { Footer } from './components/Footer';
import { ErrorBoundary } from './components/ErrorBoundary';

// Pages
import { DashboardPage } from './components/pages/DashboardPage';
import { AiCopilotPage } from './components/pages/AiCopilotPage';
import { ReadinessRoadmapPage } from './components/pages/ReadinessRoadmapPage';
import { LearningProgressPage } from './components/pages/LearningProgressPage';
import { CompareOpportunitiesPage } from './components/pages/CompareOpportunitiesPage';
import { ResumeAnalysisPage } from './components/pages/ResumeAnalysisPage';
import { ResumeBuilderPage } from './components/pages/ResumeBuilderPage';
import { JobMatchingPage } from './components/pages/JobMatchingPage';
import { PreparationPlanPage } from './components/pages/PreparationPlanPage';
import { ProfilePage } from './components/pages/ProfilePage';
import { InterviewPreparationPage } from './components/InterviewPreparationPage';
import { VoiceInterviewPage } from './components/pages/VoiceInterviewPage';
import { PracticeArenaPage } from './components/pages/PracticeArenaPage';

import { SAMPLE_PRESETS } from './data/mockData';
import { generatePreparationPlan } from './services/recommendationService';
import {
  NavigationPage,
  UploadedFileMeta,
  PlacementAnalysisResult,
  SampleProfilePreset,
  ResumeAiAnalysis as ResumeAiAnalysisType
} from './types';

function MainAppContent() {
  const { isAuthenticated, user, isDemoMode, setIsDemoMode } = useAuth();

  // Page Navigation State ('dashboard' by default)
  const [currentPage, setCurrentPage] = useState<NavigationPage>('dashboard');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState<boolean>(false);

  // Clean initial state for new authenticated user
  const [uploadedFile, setUploadedFile] = useState<UploadedFileMeta | null>(null);
  const [extractedText, setExtractedText] = useState<string>('');
  const [company, setCompany] = useState<string>('');
  const [role, setRole] = useState<string>('');
  const [jobDescription, setJobDescription] = useState<string>('');

  // Gemini AI Resume Analysis states
  const [aiAnalysis, setAiAnalysis] = useState<ResumeAiAnalysisType | null>(null);
  const [isAiAnalyzing, setIsAiAnalyzing] = useState<boolean>(false);
  const [aiAnalysisError, setAiAnalysisError] = useState<string | null>(null);

  // Validation & Loading states
  const [resumeError, setResumeError] = useState<string | null>(null);
  const [jdError, setJdError] = useState<string | null>(null);
  const [matchJobError, setMatchJobError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<number>(0);
  const [loadingMessage, setLoadingMessage] = useState<string>(
    'Comparing your resume with the job description...'
  );

  // Results state
  const [result, setResult] = useState<PlacementAnalysisResult | null>(null);

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  // Phase 6: AI Preparation Plan derived from candidate skills, missing skills, target role/company
  const preparationPlan = useMemo(() => {
    if (!result) return null;
    return generatePreparationPlan(
      {
        candidateName: aiAnalysis?.candidateName || user?.name || uploadedFile?.name,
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
      result.isDemoPreview ?? isDemoMode
    );
  }, [result, aiAnalysis, user, uploadedFile, extractedText, company, role, jobDescription, isDemoMode]);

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
    }, 60000);

    try {
      const response = await fetch('/api/analyze-resume', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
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

  // Preset Selection Handler (Explicitly Opt-in Demo)
  const handleSelectPreset = (preset: SampleProfilePreset) => {
    setIsDemoMode(true);
    setUploadedFile({
      name: preset.resumeFileName,
      size: preset.resumeFileSize,
      type: 'application/pdf',
      lastModified: Date.now(),
      extractedText: preset.extractedText || '',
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
  };

  // Sample JD shortcut
  const handleLoadSampleJD = (type: 'sde' | 'da' | 'fe') => {
    const preset =
      type === 'sde'
        ? SAMPLE_PRESETS[0]
        : type === 'da'
        ? SAMPLE_PRESETS[1]
        : SAMPLE_PRESETS[2];
    setCompany(preset.company);
    setRole(preset.role);
    setJobDescription(preset.jobDescription);
    setJdError(null);
    setMatchJobError(null);
  };

  // Form Reset to clean slate
  const handleReset = () => {
    setIsDemoMode(false);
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
  };

  // Handle new uploaded PDF extraction completion -> trigger Gemini analysis
  const handleExtractedTextUpdate = (text: string) => {
    setIsDemoMode(false);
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
    }, 60000);

    try {
      const response = await fetch('/api/match-job', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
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

  // If user is not authenticated, show professional Google authentication screen
  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  // Render Current Active Page
  const renderActivePage = () => {
    switch (currentPage) {
      case 'dashboard':
        return (
          <DashboardPage
            onNavigate={setCurrentPage}
            result={result}
            aiAnalysis={aiAnalysis}
            uploadedFile={uploadedFile}
            targetCompany={company}
            targetRole={role}
            presets={SAMPLE_PRESETS}
            onSelectPreset={handleSelectPreset}
          />
        );

      case 'ai-copilot':
        return (
          <AiCopilotPage
            onNavigate={setCurrentPage}
            aiAnalysis={aiAnalysis}
            uploadedFile={uploadedFile}
            result={result}
            targetCompany={company}
            targetRole={role}
            jobDescription={jobDescription}
          />
        );

      case 'readiness-roadmap':
        return (
          <ReadinessRoadmapPage
            onNavigate={setCurrentPage}
            aiAnalysis={aiAnalysis}
            uploadedFile={uploadedFile}
            result={result}
            targetCompany={company}
            targetRole={role}
            onUpdateTargetInfo={(newCompany, newRole) => {
              setCompany(newCompany);
              setRole(newRole);
            }}
          />
        );

      case 'learning-progress':
        return (
          <LearningProgressPage
            onNavigate={setCurrentPage}
            targetCompany={company}
            targetRole={role}
          />
        );

      case 'compare-opportunities':
        return (
          <CompareOpportunitiesPage
            onNavigate={setCurrentPage}
            aiAnalysis={aiAnalysis}
            uploadedFile={uploadedFile}
            result={result}
            targetCompany={company}
            targetRole={role}
            jobDescription={jobDescription}
            presets={SAMPLE_PRESETS}
          />
        );

      case 'resume-analysis':
        return (
          <ResumeAnalysisPage
            uploadedFile={uploadedFile}
            extractedText={extractedText}
            onFileSelect={(file) => {
              setIsDemoMode(false);
              setUploadedFile(file);
              if (file) setResumeError(null);
            }}
            onExtractedTextChange={handleExtractedTextUpdate}
            resumeError={resumeError}
            aiAnalysis={aiAnalysis}
            isAiAnalyzing={isAiAnalyzing}
            aiAnalysisError={aiAnalysisError}
            onRetryAiAnalysis={() => analyzeResumeWithGemini(extractedText)}
            onNavigate={setCurrentPage}
          />
        );

      case 'resume-builder':
        return (
          <ResumeBuilderPage
            onNavigate={setCurrentPage}
            uploadedFile={uploadedFile}
            extractedText={extractedText}
            targetCompany={company}
            targetRole={role}
          />
        );

      case 'job-matching':
        return (
          <JobMatchingPage
            company={company}
            role={role}
            jobDescription={jobDescription}
            onCompanyChange={setCompany}
            onRoleChange={setRole}
            onJobDescriptionChange={(val) => {
              setJobDescription(val);
              if (val.trim().length >= 20) setJdError(null);
            }}
            onLoadSampleJD={handleLoadSampleJD}
            jdError={jdError}
            onAnalyze={performJobMatchWithGemini}
            isLoading={isLoading}
            loadingStep={loadingStep}
            loadingMessage={loadingMessage}
            hasResume={
              !!uploadedFile &&
              ((extractedText && extractedText.trim().length > 0) ||
                !!uploadedFile.extractedText)
            }
            matchJobError={matchJobError}
            result={result}
            onNavigate={setCurrentPage}
            uploadedFile={uploadedFile}
          />
        );

      case 'preparation-plan':
        return (
          <PreparationPlanPage
            plan={preparationPlan}
            targetCompany={company}
            targetRole={role}
            onNavigate={setCurrentPage}
            onSelectPreset={handleSelectPreset}
            presets={SAMPLE_PRESETS}
          />
        );

      case 'interview-prep':
        return (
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
        );

      case 'voice-interview':
        return (
          <VoiceInterviewPage
            onNavigate={setCurrentPage}
            targetCompany={company}
            targetRole={role}
            candidateName={aiAnalysis?.candidateName || user?.name}
            aiAnalysis={aiAnalysis}
            uploadedFile={uploadedFile}
            jobDescription={jobDescription}
          />
        );

      case 'practice-arena':
        return (
          <PracticeArenaPage
            onNavigate={setCurrentPage}
            result={result}
            aiAnalysis={aiAnalysis}
            uploadedFile={uploadedFile}
            targetCompany={company}
            targetRole={role}
          />
        );

      case 'profile':
        return (
          <ProfilePage
            aiAnalysis={aiAnalysis}
            uploadedFile={uploadedFile}
            result={result}
            targetCompany={company}
            targetRole={role}
            onNavigate={setCurrentPage}
          />
        );

      default:
        return (
          <DashboardPage
            onNavigate={setCurrentPage}
            result={result}
            aiAnalysis={aiAnalysis}
            uploadedFile={uploadedFile}
            targetCompany={company}
            targetRole={role}
            presets={SAMPLE_PRESETS}
            onSelectPreset={handleSelectPreset}
          />
        );
    }
  };

  return (
    <div
      id="placement-assistant-app"
      className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors duration-200"
    >
      {/* 1. Left Sidebar Navigation (Desktop + Mobile Drawer) */}
      <Sidebar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        isOpenMobile={isMobileNavOpen}
        onCloseMobile={() => setIsMobileNavOpen(false)}
        targetCompany={company}
        targetRole={role}
        candidateName={aiAnalysis?.candidateName || user?.name}
        hasResume={!!uploadedFile}
        matchScore={result?.overallScore}
      />

      {/* 2. Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Navbar */}
        <TopNavbar
          currentPage={currentPage}
          onOpenMobileNav={() => setIsMobileNavOpen(true)}
          presets={SAMPLE_PRESETS}
          onSelectPreset={handleSelectPreset}
          onReset={handleReset}
          targetCompany={company}
          targetRole={role}
          isDemoPreview={result?.isDemoPreview}
        />

        {/* Page Content View */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <ErrorBoundary
            resetKey={currentPage}
            fallbackTitle="Unable to display this view"
            fallbackMessage="An unexpected error occurred while rendering this page. You can try reloading the view or navigate to another section."
          >
            {renderActivePage()}
          </ErrorBoundary>
        </main>

        {/* Footer */}
        <Footer />

      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MainAppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
