import React from 'react';
import {
  LayoutDashboard,
  Bot,
  Milestone,
  GitCompare,
  TrendingUp,
  FileText,
  Target,
  Compass,
  MessageSquareCode,
  User,
  GraduationCap,
  Building2,
  X,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  LogOut,
  AlertTriangle,
  UploadCloud,
  Sparkles,
  Terminal,
  Mic
} from 'lucide-react';
import { NavigationPage } from '../types';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  currentPage: NavigationPage;
  onNavigate: (page: NavigationPage) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  targetCompany?: string;
  targetRole?: string;
  candidateName?: string;
  hasResume?: boolean;
  matchScore?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onNavigate,
  isOpenMobile,
  onCloseMobile,
  targetCompany,
  targetRole,
  candidateName,
  hasResume,
  matchScore
}) => {
  const { user, signOut, isDemoMode, setIsDemoMode } = useAuth();

  const navItems: {
    id: NavigationPage;
    label: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }[] = [
    {
      id: 'dashboard',
      label: 'Overview',
      description: 'Placement status and next actions',
      icon: LayoutDashboard
    },
    {
      id: 'resume-analysis',
      label: 'Resume Analysis',
      description: 'Skill extraction and ATS review',
      icon: FileText
    },
    {
      id: 'resume-builder',
      label: 'AI Resume Builder',
      description: 'Create & tailor ATS-optimized resumes',
      icon: Sparkles,
      badge: 'PRO'
    },
    {
      id: 'job-matching',
      label: 'Job Matching',
      description: 'Role alignment and gap scoring',
      icon: Target
    },
    {
      id: 'preparation-plan',
      label: 'Preparation Plan',
      description: 'Structured 30-day placement schedule',
      icon: Compass
    },
    {
      id: 'interview-prep',
      label: 'Interview Practice',
      description: 'Targeted technical and HR practice',
      icon: MessageSquareCode,
      badge: 'Interactive'
    },
    {
      id: 'voice-interview',
      label: 'Voice Interview Simulator',
      description: 'Live spoken mock interviews with speech recognition & AI feedback',
      icon: Mic,
      badge: 'NEW'
    },
    {
      id: 'practice-arena',
      label: 'Practice Arena',
      description: 'Coding, SQL, quantitative & logical reasoning arena',
      icon: Terminal,
      badge: 'NEW'
    },
    {
      id: 'readiness-roadmap',
      label: 'Readiness Roadmap',
      description: '9-stage placement milestone pathway',
      icon: Milestone
    },
    {
      id: 'compare-opportunities',
      label: 'Compare Opportunities',
      description: 'Side-by-side role and skill evaluation',
      icon: GitCompare
    },
    {
      id: 'learning-progress',
      label: 'Learning Progress',
      description: 'Daily tasks, categories, and streak tracking',
      icon: TrendingUp
    },
    {
      id: 'ai-copilot',
      label: 'AI Copilot',
      description: 'Context-aware career & placement advisor',
      icon: Bot,
      badge: 'PRO'
    },
    {
      id: 'profile',
      label: 'My Profile',
      description: 'Academic credentials and target settings',
      icon: User
    }
  ];

  const handleNavClick = (pageId: NavigationPage) => {
    onNavigate(pageId);
    onCloseMobile();
  };

  const displayName = isDemoMode
    ? candidateName || 'Sample Student'
    : user?.name || candidateName || 'Candidate';

  const userEmail = user?.email || (isDemoMode ? 'sample.track@placementor.edu' : 'student@university.edu');

  const getInitials = (name: string) => {
    if (!name) return 'ST';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const navContent = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 select-none">
      
      {/* 1. Brand Header */}
      <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <button
          type="button"
          onClick={() => handleNavClick('dashboard')}
          className="flex items-center space-x-3 text-left group cursor-pointer focus:outline-hidden"
        >
          <div className="w-9 h-9 rounded-xl bg-blue-600 dark:bg-blue-500 flex items-center justify-center text-white shadow-xs group-hover:bg-blue-700 dark:group-hover:bg-blue-600 transition-colors shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                PlaceMentor AI
              </span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                PRO
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              College Placement Assistant
            </p>
          </div>
        </button>

        {/* Mobile close button */}
        <button
          type="button"
          onClick={onCloseMobile}
          className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Demo Mode Notice (Restrained & Functional) */}
      {isDemoMode && (
        <div className="mx-3 mt-3 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/80 flex items-center justify-between text-xs">
          <div className="flex items-center space-x-1.5 text-amber-800 dark:text-amber-300 font-semibold text-[11px]">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>Sample Track Active</span>
          </div>
          <button
            type="button"
            onClick={() => setIsDemoMode(false)}
            className="text-[10px] font-bold text-amber-800 dark:text-amber-200 hover:underline cursor-pointer"
          >
            Exit Demo
          </button>
        </div>
      )}

      {/* 2. Main Navigation Links */}
      <div className="flex-1 py-3 px-3 space-y-1 overflow-y-auto">
        <div className="px-3 pb-1.5 pt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Placement Modules
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;

          return (
            <button
              key={item.id}
              id={`sidebar-nav-${item.id}`}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-colors relative cursor-pointer ${
                isActive
                  ? 'bg-blue-600 text-white font-semibold shadow-xs'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-3 min-w-0">
                <div
                  className={`p-1.5 rounded-lg shrink-0 transition-colors ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate flex items-center gap-1.5">
                    <span>{item.label}</span>
                    {item.badge && (
                      <span
                        className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase tracking-wide ${
                          isActive
                            ? 'bg-white/25 text-white'
                            : 'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <div
                    className={`text-[10px] truncate ${
                      isActive ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {item.description}
                  </div>
                </div>
              </div>

              {isActive ? (
                <div className="w-1.5 h-4 rounded-full bg-white ml-2 shrink-0" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-2" />
              )}
            </button>
          );
        })}
      </div>

      {/* 3. Target Role & Placement Readiness Snapshot */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> Target Role
            </span>
            {matchScore !== undefined ? (
              <span className="font-mono font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950 px-1.5 py-0.5 rounded border border-blue-200 dark:border-blue-800 text-[10px]" title="Semantic Alignment Score">
                {matchScore}% Match
              </span>
            ) : (
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Pending Match</span>
            )}
          </div>

          <div>
            <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
              {targetCompany || 'No Company Selected'}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {targetRole || 'Configure in Job Matching'}
            </p>
          </div>

          <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between text-[10px]">
            <span className="flex items-center gap-1">
              {hasResume ? (
                <>
                  <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-slate-600 dark:text-slate-300 font-medium">Resume Ready</span>
                </>
              ) : (
                <>
                  <UploadCloud className="w-3 h-3 text-slate-400" />
                  <span className="text-slate-500">No Resume</span>
                </>
              )}
            </span>
            <button
              type="button"
              onClick={() => handleNavClick(hasResume ? 'job-matching' : 'resume-analysis')}
              className="text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
            >
              {hasResume ? 'Configure Target' : 'Upload Resume'}
            </button>
          </div>
        </div>

        {/* 4. Authenticated Student Account Footer */}
        <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/80 flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleNavClick('profile')}
            className="flex items-center space-x-2.5 min-w-0 flex-1 text-left cursor-pointer hover:opacity-85 transition-opacity"
            title="View Candidate Profile"
          >
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0 overflow-hidden shadow-2xs">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={displayName}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span>{getInitials(displayName)}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                {displayName}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="truncate">{userEmail}</span>
              </p>
            </div>
          </button>

          {/* Sign out button */}
          <button
            id="sidebar-btn-signout"
            type="button"
            onClick={signOut}
            className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer shrink-0 ml-1"
            title="Sign Out"
            aria-label="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        id="desktop-sidebar"
        className="hidden md:block w-64 lg:w-72 shrink-0 h-screen sticky top-0 z-30"
      >
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white dark:bg-slate-900 shadow-xl z-10 animate-in slide-in-from-left duration-200">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
};
