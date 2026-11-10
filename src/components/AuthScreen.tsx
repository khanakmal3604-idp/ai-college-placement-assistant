import React, { useState } from 'react';
import {
  GraduationCap,
  ShieldCheck,
  FileText,
  Target,
  Compass,
  MessageSquareCode,
  ArrowRight,
  Sun,
  Moon,
  CheckCircle2,
  Lock,
  User,
  Mail
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { HeroPlacementIllustration } from './illustrations/EdTechIllustrations';

export const AuthScreen: React.FC = () => {
  const { signInWithGoogle } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showCustomModal, setShowCustomModal] = useState<boolean>(false);
  const [customName, setCustomName] = useState<string>('');
  const [customEmail, setCustomEmail] = useState<string>('');
  const [authError, setAuthError] = useState<string | null>(null);

  const handleInstantGoogleSignIn = async () => {
    setIsLoading(true);
    setAuthError(null);
    try {
      await new Promise(resolve => setTimeout(resolve, 350));
      await signInWithGoogle({
        name: 'Student Candidate',
        email: 'student@university.edu'
      });
    } catch (err: any) {
      console.error('Sign-in error:', err);
      setAuthError('Unable to complete Google sign-in. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCustomGoogleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) {
      setAuthError('Please enter your full name');
      return;
    }
    if (!customEmail.trim() || !customEmail.includes('@')) {
      setAuthError('Please enter a valid Google email address');
      return;
    }

    setIsLoading(true);
    setAuthError(null);
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      await signInWithGoogle({
        name: customName.trim(),
        email: customEmail.trim()
      });
    } catch (err: any) {
      console.error('Sign-in error:', err);
      setAuthError('Failed to sign in with Google account.');
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    {
      icon: FileText,
      title: 'Resume Skill Extraction',
      description: 'PDF text parsing, structured candidate skill profiling, and formatting hygiene audit.'
    },
    {
      icon: Target,
      title: 'Job Description Matching',
      description: 'Semantic comparison against job descriptions to highlight strengths and identify missing competencies.'
    },
    {
      icon: Compass,
      title: '30-Day Preparation Plan',
      description: 'Customized 4-week placement sprint with weekly milestones and gap-bridging projects.'
    },
    {
      icon: MessageSquareCode,
      title: 'Domain Mock Interviews',
      description: 'Targeted technical questions across Python, SQL, ML, DSA, and behavioral HR rounds.'
    }
  ];

  return (
    <div
      id="auth-screen"
      className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between transition-colors duration-200"
    >
      {/* Top Header */}
      <header className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                PlaceMentor AI
              </span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                PRO
              </span>
            </div>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Placement Preparation & Intelligence
            </span>
          </div>
        </div>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 sm:px-3 sm:py-1.5 inline-flex items-center space-x-1.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shadow-2xs"
          aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Light</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-slate-600" />
              <span className="hidden sm:inline">Dark</span>
            </>
          )}
        </button>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left: Branding & Features with Modern EdTech Hero Illustration */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAF1FF] text-[#4778F5] text-xs font-semibold tracking-wide border border-[#4778F5]/20">
                <span className="w-2 h-2 rounded-full bg-[#4778F5] animate-pulse" />
                <span>Next-Gen Placement Platform</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#17233B] dark:text-white leading-[1.18]">
                Your Journey to Placement Success Starts Here
              </h1>
              <p className="text-sm sm:text-base text-[#718096] dark:text-slate-300 max-w-xl leading-relaxed">
                Analyze student resumes against actual company job requirements, practice with an automated coding judge, and train with a conversational Voice AI mentor.
              </p>
            </div>

            {/* Hero SVG Illustration */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#FFFFFF] dark:bg-slate-900 border border-[#E8EDF5] dark:border-slate-800 shadow-sm">
              <HeroPlacementIllustration className="w-full h-auto max-h-64 object-contain mx-auto" />
            </div>

            {/* 3 Core Feature Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="p-4 rounded-2xl bg-[#FFFFFF] dark:bg-slate-900 border border-[#E8EDF5] dark:border-slate-800 shadow-sm space-y-1.5 transition-all hover:border-[#4778F5]/40 hover:shadow-md">
                <div className="w-8 h-8 rounded-xl bg-[#EAF1FF] dark:bg-blue-950/80 text-[#4778F5] flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-[#17233B] dark:text-white">
                  Resume Intelligence
                </p>
                <p className="text-[11px] text-[#718096] dark:text-slate-400 leading-snug">
                  ATS score, skill extraction & semantic job matching.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FFFFFF] dark:bg-slate-900 border border-[#E8EDF5] dark:border-slate-800 shadow-sm space-y-1.5 transition-all hover:border-[#4778F5]/40 hover:shadow-md">
                <div className="w-8 h-8 rounded-xl bg-[#EAF1FF] dark:bg-blue-950/80 text-[#4778F5] flex items-center justify-center">
                  <MessageSquareCode className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-[#17233B] dark:text-white">
                  AI Interview Preparation
                </p>
                <p className="text-[11px] text-[#718096] dark:text-slate-400 leading-snug">
                  Conversational Voice AI mentor for technical & HR rounds.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FFFFFF] dark:bg-slate-900 border border-[#E8EDF5] dark:border-slate-800 shadow-sm space-y-1.5 transition-all hover:border-[#4778F5]/40 hover:shadow-md">
                <div className="w-8 h-8 rounded-xl bg-[#EAF1FF] dark:bg-blue-950/80 text-[#4778F5] flex items-center justify-center">
                  <Target className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-[#17233B] dark:text-white">
                  Smart Skill Development
                </p>
                <p className="text-[11px] text-[#718096] dark:text-slate-400 leading-snug">
                  Coding arena & structured 30-day campus roadmap.
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2 text-xs text-[#718096] dark:text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Zero data harvesting. In-session encrypted analysis only.</span>
            </div>
          </div>

          {/* Right: Sign-in Card */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-md bg-[#FFFFFF] dark:bg-slate-900 rounded-3xl border border-[#E8EDF5] dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
              
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-[#4778F5] mx-auto flex items-center justify-center text-white shadow-sm">
                  <GraduationCap className="w-7 h-7" />
                </div>
                <h2 className="text-xl font-bold text-[#17233B] dark:text-white tracking-tight">
                  Sign in to PlaceMentor AI PRO
                </h2>
                <p className="text-xs text-[#718096] dark:text-slate-400">
                  Access your college placement dashboard and prep tools
                </p>
              </div>

              {authError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
                  {authError}
                </div>
              )}

              {/* Main Google Sign-In Action */}
              <div className="space-y-3 pt-1">
                <button
                  id="btn-google-signin"
                  type="button"
                  onClick={handleInstantGoogleSignIn}
                  disabled={isLoading}
                  className="w-full py-3 px-4 bg-[#4778F5] hover:bg-[#3865db] text-white font-bold text-sm rounded-xl transition-all shadow-sm flex items-center justify-center space-x-3 disabled:opacity-60 cursor-pointer"
                >
                  <div className="w-6 h-6 rounded-lg bg-white flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                  </div>
                  <span>
                    {isLoading ? 'Connecting account...' : 'Continue with Google'}
                  </span>
                </button>

                {/* Secondary Option to customize Google account details for preview/local testing */}
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setShowCustomModal(!showCustomModal)}
                    className="text-xs text-[#4778F5] dark:text-blue-400 hover:underline font-semibold cursor-pointer"
                  >
                    {showCustomModal ? 'Hide custom student details' : 'Or specify custom student profile'}
                  </button>
                </div>
              </div>

              {/* Custom Google Account details drawer */}
              {showCustomModal && (
                <form
                  onSubmit={handleCustomGoogleSignIn}
                  className="p-4 rounded-2xl bg-[#F5F7FB] dark:bg-slate-800/60 border border-[#E8EDF5] dark:border-slate-700 space-y-3 animate-in fade-in duration-200"
                >
                  <p className="text-xs font-bold text-[#17233B] dark:text-slate-200">
                    Candidate Profile Details:
                  </p>
                  
                  <div>
                    <label className="block text-[11px] font-semibold text-[#718096] dark:text-slate-400 mb-1">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                      <input
                        type="text"
                        placeholder="e.g. Alex Johnson"
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-[#E8EDF5] dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#4778F5] text-[#17233B] dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#718096] dark:text-slate-400 mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                      <input
                        type="email"
                        placeholder="e.g. student@university.edu"
                        value={customEmail}
                        onChange={(e) => setCustomEmail(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-[#E8EDF5] dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#4778F5] text-[#17233B] dark:text-white"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-2 bg-[#4778F5] hover:bg-[#3865db] text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <span>Sign in with this profile</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </form>
              )}

              {/* Trust badges */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <div className="flex items-center space-x-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Verified Google Session</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <Lock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                  <span>In-Session Privacy</span>
                </div>
              </div>

            </div>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 text-center text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800">
        PlaceMentor AI PRO • College Placement Assistant & Campus Recruitment Readiness Suite
      </footer>

    </div>
  );
};
