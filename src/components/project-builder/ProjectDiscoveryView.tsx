import React, { useState, useMemo } from 'react';
import {
  FolderKanban,
  Search,
  Filter,
  Sparkles,
  ArrowRight,
  Clock,
  Briefcase,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronRight,
  Cpu,
  Layers,
  ShieldAlert,
  Zap,
  Target,
  FileText,
  UserCheck,
  PlusCircle,
} from 'lucide-react';
import { ProjectDifficulty, ProjectDomain, ProjectTemplate, StudentProfileContext } from '../../types/projectBuilder';
import { DOMAINS_LIST } from '../../data/projectBuilderData';
import { ProjectBuilderService } from '../../services/projectBuilderService';

interface ProjectDiscoveryViewProps {
  templates: ProjectTemplate[];
  profileContext: StudentProfileContext;
  onSelectProject: (templateId: string) => void;
  onRequestCustomIdea?: () => void;
}

export const ProjectDiscoveryView: React.FC<ProjectDiscoveryViewProps> = ({
  templates,
  profileContext,
  onSelectProject,
}) => {
  const [selectedDomain, setSelectedDomain] = useState<string>('All Domains');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => ProjectBuilderService.getBookmarkedIds());
  const [showSavedOnly, setShowSavedOnly] = useState<boolean>(false);

  const activeProjects = useMemo(() => ProjectBuilderService.getActiveProjects(), []);

  // Compute matched recommendations with scoring
  const scoredRecommendations = useMemo(() => {
    return ProjectBuilderService.calculateRecommendations(profileContext);
  }, [profileContext]);

  // Filtered list
  const filteredProjects = useMemo(() => {
    return scoredRecommendations.filter(({ template }) => {
      if (showSavedOnly && !bookmarkedIds.includes(template.id)) {
        return false;
      }
      if (selectedDomain !== 'All Domains' && template.domain !== selectedDomain) {
        return false;
      }
      if (selectedDifficulty !== 'All' && template.difficulty !== selectedDifficulty) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = template.title.toLowerCase().includes(q);
        const matchesTagline = template.shortTagline.toLowerCase().includes(q);
        const matchesRoles = template.targetRoles.some((r) => r.toLowerCase().includes(q));
        const matchesTech = template.techStack.some((ts) =>
          ts.technologies.some((t) => t.toLowerCase().includes(q))
        );
        return matchesTitle || matchesTagline || matchesRoles || matchesTech;
      }
      return true;
    });
  }, [scoredRecommendations, selectedDomain, selectedDifficulty, searchQuery, showSavedOnly, bookmarkedIds]);

  const handleToggleBookmark = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    ProjectBuilderService.toggleBookmark(id);
    setBookmarkedIds([...ProjectBuilderService.getBookmarkedIds()]);
  };

  const domainIcon = (domain: ProjectDomain) => {
    switch (domain) {
      case 'Artificial Intelligence & ML':
        return <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400" />;
      case 'Systems & Backend Engineering':
        return <Cpu className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
      case 'Cloud, DevOps & Microservices':
        return <Layers className="w-4 h-4 text-blue-600 dark:text-blue-400" />;
      case 'Cybersecurity & Network Security':
        return <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />;
      default:
        return <FolderKanban className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />;
    }
  };

  const difficultyBadge = (diff: ProjectDifficulty) => {
    switch (diff) {
      case 'Beginner':
        return 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      case 'Intermediate':
        return 'text-blue-700 bg-blue-50 dark:bg-blue-950/40 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'Advanced':
        return 'text-violet-700 bg-violet-50 dark:bg-violet-950/40 dark:text-violet-300 border-violet-200 dark:border-violet-800';
    }
  };

  const activeProjectsCount = Object.keys(activeProjects).length;

  return (
    <div className="space-y-6">
      {/* Student Profile Analysis Banner */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-md bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Student Capability Profile
                </h2>
                <span className="text-xs px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 font-medium">
                  Verified Context
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Recommendations tailored to your real skills, target role, and placement objectives.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            {profileContext.targetRole && (
              <div className="px-3 py-1.5 rounded bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                <span className="text-slate-400 dark:text-slate-500 mr-1.5">Target:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{profileContext.targetRole}</span>
              </div>
            )}
            {profileContext.targetCompany && (
              <div className="px-3 py-1.5 rounded bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                <span className="text-slate-400 dark:text-slate-500 mr-1.5">Target Co:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{profileContext.targetCompany}</span>
              </div>
            )}
          </div>
        </div>

        {/* Skills Chips & Readiness */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
              Detected Core Skills
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(profileContext.technicalSkills && profileContext.technicalSkills.length > 0) ? (
                profileContext.technicalSkills.slice(0, 6).map((skill, idx) => (
                  <span
                    key={idx}
                    className="text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-mono"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500 italic">Upload your resume to extract skills automatically</span>
              )}
            </div>
          </div>

          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
              High-Yield Growth Targets
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(profileContext.missingSkills && profileContext.missingSkills.length > 0) ? (
                profileContext.missingSkills.slice(0, 4).map((skill, idx) => (
                  <span
                    key={idx}
                    className="text-xs px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 font-mono"
                  >
                    + {skill}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500 italic">Full-stack testing & cloud deployment</span>
              )}
            </div>
          </div>

          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-1.5">
              Builder Workspace Status
            </span>
            <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
              <span className="font-semibold text-indigo-600 dark:text-indigo-400 text-sm">
                {activeProjectsCount}
              </span>
              <span>projects in progress</span>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              <span className="font-semibold text-slate-900 dark:text-white text-sm">
                {bookmarkedIds.length}
              </span>
              <span>saved</span>
            </div>
          </div>
        </div>
      </section>

      {/* Active In-Progress Projects Strip (If any) */}
      {activeProjectsCount > 0 && (
        <section className="bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/50 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-900 dark:text-indigo-300">
              <Zap className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>Resume Preparation — Active Workspaces</span>
            </div>
            <span className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
              {activeProjectsCount} Active
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.entries(activeProjects).map(([projId, activeState]) => {
              const tmpl = templates.find((t) => t.id === projId);
              const completedCount = activeState.completedTaskIds.length;
              const totalCount = tmpl ? tmpl.phases.reduce((acc, p) => acc + p.tasks.length, 0) : 10;
              const percent = Math.round((completedCount / (totalCount || 1)) * 100);

              return (
                <div
                  key={projId}
                  onClick={() => onSelectProject(projId)}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 hover:border-indigo-500 dark:hover:border-indigo-500 cursor-pointer transition-all shadow-sm group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-xs font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
                      {activeState.title}
                    </h3>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 shrink-0" />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>{completedCount}/{totalCount} tasks completed</span>
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">{percent}%</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                    <div
                      className="bg-indigo-600 h-full rounded-full transition-all duration-300"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Discovery Filters & Search Bar */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by project title, framework (FastAPI, Redis, Docker), or target role..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-md px-3 py-2 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="All">All Difficulties</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            <button
              onClick={() => setShowSavedOnly(!showSavedOnly)}
              className={`text-xs px-3 py-2 rounded-md border flex items-center gap-1.5 transition-colors ${
                showSavedOnly
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 font-semibold'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Saved ({bookmarkedIds.length})</span>
            </button>
          </div>
        </div>

        {/* Domain horizontal pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {DOMAINS_LIST.map((domain) => (
            <button
              key={domain}
              onClick={() => setSelectedDomain(domain)}
              className={`text-xs px-3 py-1.5 rounded-md whitespace-nowrap transition-colors shrink-0 ${
                selectedDomain === domain
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {domain}
            </button>
          ))}
        </div>
      </div>

      {/* Project Recommendation Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredProjects.map(({ template, matchScore, matchReasons, growthOpportunities }) => {
          const isBookmarked = bookmarkedIds.includes(template.id);
          const hasActive = !!activeProjects[template.id];

          return (
            <article
              key={template.id}
              onClick={() => onSelectProject(template.id)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 hover:border-indigo-500/80 dark:hover:border-indigo-500/80 transition-all cursor-pointer flex flex-col justify-between group shadow-sm hover:shadow"
            >
              <div>
                {/* Header row */}
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      {domainIcon(template.domain)}
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      {template.domain}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded border font-semibold ${difficultyBadge(
                        template.difficulty
                      )}`}
                    >
                      {template.difficulty}
                    </span>
                    <button
                      onClick={(e) => handleToggleBookmark(e, template.id)}
                      title={isBookmarked ? 'Remove bookmark' : 'Bookmark project'}
                      className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {isBookmarked ? (
                        <BookmarkCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Title & Tagline */}
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {template.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                  {template.shortTagline}
                </p>

                {/* Key Features bullet list */}
                <ul className="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                  {template.keyFeatures.slice(0, 3).map((feat, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-indigo-500 mt-0.5">•</span>
                      <span className="line-clamp-1">{feat}</span>
                    </li>
                  ))}
                </ul>

                {/* Match alignment tag */}
                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="line-clamp-1 text-[11px]">
                      {matchReasons[0] || 'Matches your core target domain'}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 shrink-0">
                    {matchScore}% fit
                  </span>
                </div>
              </div>

              {/* Footer row */}
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    ~{template.estimatedHours} hrs
                  </span>
                  <span className="flex items-center gap-1 line-clamp-1 max-w-[140px]">
                    <Briefcase className="w-3.5 h-3.5 shrink-0" />
                    {template.targetRoles[0]}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform">
                  <span>{hasActive ? 'Open Workspace' : 'Explore & Plan'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {filteredProjects.length === 0 && (
        <div className="text-center py-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6">
          <FolderKanban className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">No projects found</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            Try resetting your filters or search keywords to explore all engineering project templates.
          </p>
          <button
            onClick={() => {
              setSelectedDomain('All Domains');
              setSelectedDifficulty('All');
              setSearchQuery('');
              setShowSavedOnly(false);
            }}
            className="mt-4 text-xs px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};
