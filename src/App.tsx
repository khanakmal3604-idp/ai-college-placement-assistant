/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthScreen } from './components/AuthScreen';
import { Sidebar } from './components/Sidebar';
import { TopNavbar } from './components/TopNavbar';
import { QuickSearchModal } from './components/QuickSearchModal';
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
import { CompanyHubPage } from './components/pages/CompanyHubPage';
import { ProjectBuilderPage } from './components/pages/ProjectBuilderPage';

import { SAMPLE_PRESETS } from './data/mockData';
import { generatePreparationPlan } from './services/recommendationService';
import {
  NavigationPage,
  UploadedFileMeta,
  PlacementAnalysisResult,
  SampleProfilePreset,
  ResumeAiAnalysis as ResumeAiAnalysisType
} from './types';
import {
  loadActiveWorkflowData,
  saveActiveWorkflowData,
  clearActiveWorkflowData
} from './utils/workflowStorage';

function MainAppContent() {
  const { isAuthenticated, user, isDemoMode, setIsDemoMode } = useAuth();

  // Page Navigation State ('dashboard' by default)
  const [currentPage, setCurrentPage] = useState<NavigationPage>('dashboard');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState<boolean>(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('pm_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [isQuickSearchOpen, setIsQuickSearchOpen] = useState<boolean>(false);

  // Toggle sidebar collapse with persistence
  const handleToggleSidebarCollapse = useCallback(() => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('pm_sidebar_collapsed', String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  // Global ⌘K / Ctrl+K keyboard shortcut for fast navigation palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsQuickSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Hydrate active workflow data for authenticated user from safe localStorage
  const initialWorkflowData = useMemo(() => loadActiveWorkflowData(user?.id), [user?.id]);

  const [uploadedFile, setUploadedFile] = useState<UploadedFileMeta | null>(
    () => initialWorkflowData.uploadedFile
  );
  const [extractedText, setExtractedText] = useState<string>(
    () => initialWorkflowData.extractedText
  );
  const [company, setCompany] = useState<string>(() => initialWorkflowData.company);
  const [role, setRole] = useState<string>(() => initialWorkflowData.role);
  const [jobDescription, setJobDescription] = useState<string>(
    () => initialWorkflowData.jobDescription
  );

  // Gemini AI Resume Analysis states
  const [aiAnalysis, setAiAnalysis] = useState<ResumeAiAnalysisType | null>(
    () => initialWorkflowData.aiAnalysis
  );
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
  const [result, setResult] = useState<PlacementAnalysisResult | null>(
    () => initialWorkflowData.result
  );

  // Sync state if authenticated user ID changes
  const previousUserIdRef = useRef<string | undefined>(user?.id);
  useEffect(() => {
    if (previousUserIdRef.current !== user?.id) {
      previousUserIdRef.current = user?.id;
      const loaded = loadActiveWorkflowData(user?.id);
      setUploadedFile(loaded.uploadedFile);
      setExtractedText(loaded.extractedText);
      setCompany(loaded.company);
      setRole(loaded.role);
      setJobDescription(loaded.jobDescription);
      setAiAnalysis(loaded.aiAnalysis);
      setResult(loaded.result);
    }
  }, [user?.id]);

  // Persist active workflow updates safely to namespaced localStorage
  useEffect(() => {
    saveActiveWorkflowData(user?.id, {
      uploadedFile,
      extractedText,
      company,
      role,
      jobDescription,
      aiAnalysis,
      result
    });
  }, [user?.id, uploadedFile, extractedText, company, role, jobDescription, aiAnalysis, result]);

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
        certifications: aiAnalysis?.certifications?.map((c) => (typeof c === 'string' ? c : c.name)),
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
    setAiAnalysis(null); // Clear previous analysis immediately so stale resume details do not linger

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
    clearActiveWorkflowData(user?.id);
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

  // Student profile context for AI Project Builder
  const studentProfileContext = useMemo(() => ({
    fullName: aiAnalysis?.candidateName || user?.name,
    education: aiAnalysis?.education?.[0]?.degree || 'Undergraduate Degree',
    branch: aiAnalysis?.engineeringBranch || aiAnalysis?.education?.[0]?.branch || 'Not specified',
    technicalSkills: aiAnalysis?.skills || result?.strongSkills?.map((s) => s.name) || ['Programming Fundamentals', 'Problem Solving'],
    frameworks: ['React', 'Express', 'Tailwind CSS'],
    languages: ['TypeScript', 'JavaScript', 'Python'],
    tools: ['Git', 'Docker', 'Postman'],
    experienceLevel: 'Entry Level / Fresher',
    targetRole: role || 'Campus Placement',
    targetCompany: company || 'Campus Drive',
    existingProjects: aiAnalysis?.projects?.map((p) => p.title) || [],
    missingSkills: result?.missingSkills?.map((s) => s.name) || ['System Design', 'Production Testing', 'CI/CD'],
  }), [aiAnalysis, user, result, role, company]);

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
              setAiAnalysis(null);
              setResult(null);
              setAiAnalysisError(null);
              setMatchJobError(null);
              if (file) setResumeError(null);
            }}
            onExtractedTextChange={handleExtractedTextUpdate}
            resumeError={resumeError}
            aiAnalysis={aiAnalysis}
            isAiAnalyzing={isAiAnalyzing}
            aiAnalysisError={aiAnalysisError}
            onRetryAiAnalysis={() => analyzeResumeWithGemini(extractedText)}
            onNavigate={setCurrentPage}
            onUpdateAnalysis={(updated) => {
              setAiAnalysis(updated);
              saveActiveWorkflowData(user?.id, { aiAnalysis: updated });
            }}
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

      case 'project-builder':
        return (
          <ProjectBuilderPage
            profileContext={studentProfileContext}
            onNavigateToResumeBuilder={() => setCurrentPage('resume-builder')}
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

      case 'company-hub':
        return (
          <CompanyHubPage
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
      className="min-h-screen bg-[#F5F7FB] dark:bg-slate-950 text-[#17233B] dark:text-slate-100 flex transition-colors duration-200 font-sans"
    >
      {/* 1. Left Sidebar Navigation (Desktop + Mobile Drawer) */}
      <Sidebar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        isOpenMobile={isMobileNavOpen}
        onCloseMobile={() => setIsMobileNavOpen(false)}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={handleToggleSidebarCollapse}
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
          onOpenQuickSearch={() => setIsQuickSearchOpen(true)}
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

      {/* Global Quick Search / Command Palette (⌘K) */}
      <QuickSearchModal
        isOpen={isQuickSearchOpen}
        onClose={() => setIsQuickSearchOpen(false)}
        onNavigate={setCurrentPage}
      />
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
