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
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  LogOut,
  AlertTriangle,
  UploadCloud,
  Sparkles,
  Terminal,
  Mic,
  FolderKanban,
  PanelLeftClose,
  PanelLeftOpen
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
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

interface NavSection {
  title: string;
  items: {
    id: NavigationPage;
    label: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: 'Overview',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        description: 'Readiness overview & next steps',
        icon: LayoutDashboard
      }
    ]
  },
  {
    title: 'Career & Resume',
    items: [
      {
        id: 'resume-analysis',
        label: 'Resume Analysis',
        description: 'Skill extraction & profile audit',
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
        id: 'project-builder',
        label: 'AI Project Builder',
        description: 'Recommended projects & 10-phase roadmaps',
        icon: FolderKanban,
        badge: 'AI BUILDER'
      },
      {
        id: 'job-matching',
        label: 'Job Matching',
        description: 'Benchmark against job requirements',
        icon: Target
      }
    ]
  },
  {
    title: 'Practice & Interviews',
    items: [
      {
        id: 'company-hub',
        label: 'Company Prep Hub',
        description: 'TCS, Infosys, Amazon recruitment tracks',
        icon: Building2,
        badge: 'PRO'
      },
      {
        id: 'practice-arena',
        label: 'Practice Arena',
        description: 'Coding, SQL & Aptitude tests',
        icon: Terminal,
        badge: 'NEW'
      },
      {
        id: 'voice-interview',
        label: 'Voice AI & Tutor',
        description: '5-Q spoken mock & doubt solving',
        icon: Mic,
        badge: 'AI COACH'
      },
      {
        id: 'interview-prep',
        label: 'Question Bank',
        description: 'Technical & behavioral practice',
        icon: MessageSquareCode
      }
    ]
  },
  {
    title: 'Strategy & Tracking',
    items: [
      {
        id: 'preparation-plan',
        label: '30-Day Plan',
        description: 'Structured 4-week placement sprint',
        icon: Compass
      },
      {
        id: 'readiness-roadmap',
        label: 'Readiness Roadmap',
        description: '9-stage milestone progression',
        icon: Milestone
      },
      {
        id: 'learning-progress',
        label: 'Learning Progress',
        description: 'Task streaks & category analytics',
        icon: TrendingUp
      },
      {
        id: 'compare-opportunities',
        label: 'Compare Offers',
        description: 'Dual role requirement evaluation',
        icon: GitCompare
      },
      {
        id: 'ai-copilot',
        label: 'Placement Copilot',
        description: 'Context-aware placement advisor',
        icon: Bot,
        badge: 'PRO'
      }
    ]
  },
  {
    title: 'Account',
    items: [
      {
        id: 'profile',
        label: 'Profile & Settings',
        description: 'Target preferences & credentials',
        icon: User
      }
    ]
  }
];

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onNavigate,
  isOpenMobile,
  onCloseMobile,
  targetCompany,
  targetRole,
  candidateName,
  hasResume,
  matchScore,
  isCollapsed = false,
  onToggleCollapse
}) => {
  const { user, signOut, isDemoMode, setIsDemoMode } = useAuth();

  const handleNavClick = (pageId: NavigationPage) => {
    onNavigate(pageId);
    onCloseMobile();
  };

  const isSampleResume =
    candidateName === 'Sample Student' || candidateName === 'Sample Candidate';

  const displayName =
    user?.name ||
    (candidateName && !isSampleResume
      ? candidateName
      : isDemoMode
      ? candidateName || 'Sample Student'
      : 'Candidate');

  const userEmail =
    user?.email ||
    (isDemoMode && !user?.name && isSampleResume
      ? 'sample.track@placementor.edu'
      : 'student@university.edu');

  const getInitials = (name: string) => {
    if (!name) return 'ST';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const renderNavContent = (isMobile: boolean = false) => {
    const collapsed = !isMobile && isCollapsed;

    return (
      <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-[#E8EDF5] dark:border-slate-800 text-[#17233B] dark:text-slate-100 select-none">
        
        {/* 1. Header & Brand */}
        <div className={`p-4 border-b border-[#E8EDF5] dark:border-slate-800 flex items-center justify-between ${collapsed ? 'px-2 justify-center' : ''}`}>
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className={`flex items-center gap-3 text-left group cursor-pointer focus:outline-hidden ${collapsed ? 'justify-center w-full' : ''}`}
            title="PlaceMentor AI PRO"
          >
            <div className="w-9 h-9 rounded-xl bg-[#4778F5] flex items-center justify-center text-white shadow-xs group-hover:bg-blue-600 transition-colors shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>

            {!collapsed && (
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-extrabold tracking-tight text-[#17233B] dark:text-white">
                    PlaceMentor
                  </span>
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-black bg-[#EAF1FF] dark:bg-blue-950 text-[#4778F5] dark:text-blue-300 border border-[#4778F5]/20 dark:border-blue-800">
                    PRO
                  </span>
                </div>
                <p className="text-[10px] text-[#718096] dark:text-slate-400 font-medium truncate">
                  Placement Preparation Suite
                </p>
              </div>
            )}
          </button>

          {/* Mobile close button */}
          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            !collapsed && onToggleCollapse && (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                title="Collapse sidebar"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )
          )}
        </div>

        {/* Demo Mode Notice */}
        {isDemoMode && !collapsed && (
          <div className="mx-3 mt-3 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/80 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-amber-800 dark:text-amber-300 font-semibold text-[11px]">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              <span>Sample Track</span>
            </div>
            <button
              type="button"
              onClick={() => setIsDemoMode(false)}
              className="text-[10px] font-bold text-amber-800 dark:text-amber-200 hover:underline cursor-pointer"
            >
              Exit
            </button>
          </div>
        )}

        {/* 2. Grouped Navigation Links */}
        <div className="flex-1 py-3 px-2 space-y-4 overflow-y-auto">
          {NAV_SECTIONS.map((section) => (
            <div key={section.title} className="space-y-1">
              {!collapsed && (
                <div className="px-3 pb-1 pt-1 text-[10px] font-bold uppercase tracking-wider text-[#718096] dark:text-slate-400">
                  {section.title}
                </div>
              )}

              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;

                return (
                  <button
                    key={item.id}
                    id={`sidebar-nav-${item.id}`}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    title={collapsed ? `${item.label} — ${item.description}` : undefined}
                    className={`w-full flex items-center ${
                      collapsed ? 'justify-center p-2.5' : 'justify-between px-3 py-2.5'
                    } rounded-xl text-left transition-all duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-[#EAF1FF] text-[#4778F5] dark:bg-blue-950/70 dark:text-blue-300 font-bold shadow-2xs'
                        : 'text-[#718096] dark:text-slate-300 hover:bg-[#F5F7FB] dark:hover:bg-slate-800/80 hover:text-[#17233B] dark:hover:text-white font-medium'
                    }`}
                  >
                    <div className={`flex items-center ${collapsed ? '' : 'gap-3 min-w-0'}`}>
                      <Icon className={`w-4 h-4 shrink-0 transition-transform ${isActive ? 'text-[#4778F5] dark:text-blue-400 scale-105' : 'text-[#718096] dark:text-slate-400'}`} />
                      
                      {!collapsed && (
                        <div className="min-w-0">
                          <div className="text-xs truncate flex items-center gap-1.5">
                            <span>{item.label}</span>
                            {item.badge && (
                              <span
                                className={`text-[8px] px-1.5 py-0.2 rounded font-black tracking-tight ${
                                  isActive
                                    ? 'bg-[#4778F5] text-white'
                                    : 'bg-slate-100 dark:bg-slate-800 text-[#718096] dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {!collapsed && isActive && (
                      <div className="w-1.5 h-1.5 rounded-full bg-[#4778F5] ml-2 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* 3. Target Role Quick Card (Expanded Only) */}
        {!collapsed && (
          <div className="p-3 border-t border-[#E8EDF5] dark:border-slate-800">
            <div className="p-3 rounded-xl bg-[#F5F7FB] dark:bg-slate-800/50 border border-[#E8EDF5] dark:border-slate-700/60 space-y-1.5">
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-semibold text-[#718096] dark:text-slate-400 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-[#4778F5]" />
                  Target Goal
                </span>
                {matchScore !== undefined ? (
                  <span className="font-mono font-bold text-[#4778F5] dark:text-blue-300 bg-[#EAF1FF] dark:bg-blue-950 px-1.5 py-0.2 rounded border border-[#4778F5]/20 text-[9px]">
                    {matchScore}% Match
                  </span>
                ) : (
                  <span className="text-[9px] text-[#718096]">Awaiting JD</span>
                )}
              </div>

              <div>
                <p className="text-xs font-bold text-[#17233B] dark:text-white truncate">
                  {targetCompany || 'Set Target Company'}
                </p>
                <p className="text-[10px] text-[#718096] dark:text-slate-400 truncate">
                  {targetRole || 'Configure in Job Matching'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 4. User Account & Collapse Footer */}
        <div className={`p-2.5 border-t border-[#E8EDF5] dark:border-slate-800 flex items-center ${collapsed ? 'flex-col gap-2' : 'justify-between'}`}>
          <button
            type="button"
            onClick={() => handleNavClick('profile')}
            className={`flex items-center gap-2.5 min-w-0 text-left cursor-pointer hover:opacity-90 transition-opacity ${collapsed ? 'justify-center p-1' : 'flex-1'}`}
            title={`Signed in as ${displayName}`}
          >
            <div className="w-8 h-8 rounded-xl bg-[#4778F5] text-white font-bold text-xs flex items-center justify-center shrink-0 overflow-hidden shadow-2xs">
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

            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#17233B] dark:text-white truncate">
                  {displayName}
                </p>
                <p className="text-[10px] text-[#718096] dark:text-slate-400 truncate">
                  {userEmail}
                </p>
              </div>
            )}
          </button>

          {/* Toggle expand/collapse when collapsed or Sign out button */}
          {collapsed ? (
            onToggleCollapse && (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                title="Expand sidebar"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>
            )
          ) : (
            <button
              id="sidebar-btn-signout"
              type="button"
              onClick={signOut}
              className="p-1.5 text-[#718096] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer shrink-0"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>
    );
  };

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        id="desktop-sidebar"
        className={`hidden md:block shrink-0 h-screen sticky top-0 z-30 transition-all duration-200 ${
          isCollapsed ? 'w-16' : 'w-60 lg:w-64'
        }`}
      >
        {renderNavContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white dark:bg-slate-900 shadow-xl z-10 animate-in slide-in-from-left duration-200">
            {renderNavContent(true)}
          </div>
        </div>
      )}
    </>
  );
};
