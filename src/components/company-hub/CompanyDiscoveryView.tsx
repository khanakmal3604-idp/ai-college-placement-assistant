/**
 * Company Discovery View
 * PlaceMentor AI PRO - Company Preparation Hub
 */

import React, { useState, useMemo } from 'react';
import {
  Search,
  Building2,
  Bookmark,
  BookmarkCheck,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  Filter,
  RotateCcw
} from 'lucide-react';
import {
  CompanyInfo,
  CompanyHiringCategory,
  PreparationDifficulty
} from '../../types/companyHub';
import { CompanyHubService } from '../../services/companyHubService';
import { PageHeader } from '../common/PageHeader';
import { CompanyLogo } from '../common/CompanyLogo';

interface CompanyDiscoveryViewProps {
  companies: CompanyInfo[];
  onSelectCompany: (companyId: string) => void;
  savedCompanyIds: string[];
  recentCompanyIds: string[];
  onToggleSaveCompany: (companyId: string) => void;
}

export const CompanyDiscoveryView: React.FC<CompanyDiscoveryViewProps> = ({
  companies,
  onSelectCompany,
  savedCompanyIds,
  recentCompanyIds,
  onToggleSaveCompany
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [selectedTech, setSelectedTech] = useState<string>('All');
  const [onlySaved, setOnlySaved] = useState(false);

  // Derive unique tech stacks across companies
  const allTechnologies = useMemo(() => {
    const set = new Set<string>();
    companies.forEach((c) => {
      c.coreTechnologies.forEach((t) => set.add(t));
    });
    return Array.from(set).sort();
  }, [companies]);

  // Categories list
  const categories: ('All' | CompanyHiringCategory)[] = [
    'All',
    'Tier-1 Global Tech',
    'IT Services & Solutions',
    'Product & Fintech',
    'Consulting & Analytics'
  ];

  // Filtered companies
  const filteredCompanies = useMemo(() => {
    return companies.filter((c) => {
      // Search match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = c.name.toLowerCase().includes(q);
        const matchesTagline = c.tagline.toLowerCase().includes(q);
        const matchesRoles = c.entryLevelRoles.some((r) => r.title.toLowerCase().includes(q));
        const matchesTech = c.coreTechnologies.some((t) => t.toLowerCase().includes(q));
        if (!matchesName && !matchesTagline && !matchesRoles && !matchesTech) {
          return false;
        }
      }

      // Category match
      if (selectedCategory !== 'All' && c.category !== selectedCategory) {
        return false;
      }

      // Difficulty match
      if (selectedDifficulty !== 'All' && c.difficulty !== selectedDifficulty) {
        return false;
      }

      // Tech match
      if (selectedTech !== 'All' && !c.coreTechnologies.includes(selectedTech)) {
        return false;
      }

      // Saved only filter
      if (onlySaved && !savedCompanyIds.includes(c.id)) {
        return false;
      }

      return true;
    });
  }, [
    companies,
    searchQuery,
    selectedCategory,
    selectedDifficulty,
    selectedTech,
    onlySaved,
    savedCompanyIds
  ]);

  // Saved companies list
  const savedCompanies = useMemo(() => {
    return companies.filter((c) => savedCompanyIds.includes(c.id));
  }, [companies, savedCompanyIds]);

  // Recent companies list
  const recentCompanies = useMemo(() => {
    return recentCompanyIds
      .map((id) => companies.find((c) => c.id === id))
      .filter((c): c is CompanyInfo => !!c);
  }, [companies, recentCompanyIds]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedDifficulty('All');
    setSelectedTech('All');
    setOnlySaved(false);
  };

  return (
    <div className="space-y-6">
      {/* 1. Top Header Banner with PageHeader */}
      <PageHeader
        category="Practice & Interviews"
        title="Target Company Preparation Hub"
        subtitle="Company-specific hiring process blueprints, authentic recruitment interview rounds, core technology tracks, and placement practice roadmaps for TCS, Infosys, Amazon, Microsoft, and more."
        badge={{ label: 'CAMPUS INTELLIGENCE', variant: 'blue' }}
        actions={
          <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Verified Campus Hiring Rubrics</span>
          </div>
        }
      />

      {/* 2. Recently Explored & Saved Quick Access (if any) */}
      {(savedCompanies.length > 0 || recentCompanies.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Saved Companies */}
          {savedCompanies.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                  <BookmarkCheck className="w-4 h-4 text-amber-500" />
                  <span>Saved Target Companies ({savedCompanies.length})</span>
                </div>
                <button
                  type="button"
                  onClick={() => setOnlySaved(!onlySaved)}
                  className={`text-[11px] font-medium px-2 py-0.5 rounded transition-colors ${
                    onlySaved
                      ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {onlySaved ? 'Showing Saved' : 'Filter by Saved'}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {savedCompanies.map((c) => {
                  const stats = CompanyHubService.calculateOverallProgress(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => onSelectCompany(c.id)}
                      className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:border-blue-400 dark:hover:border-blue-600 transition-colors text-xs font-semibold text-slate-800 dark:text-slate-200 text-left"
                    >
                      <span>{c.name}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">
                        {stats.percentage}%
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Recently Explored */}
          {recentCompanies.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-2xs space-y-3">
              <div className="flex items-center space-x-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                <Clock className="w-4 h-4 text-blue-500" />
                <span>Recently Explored</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {recentCompanies.slice(0, 5).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onSelectCompany(c.id)}
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:border-blue-400 dark:hover:border-blue-600 transition-colors text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    <span>{c.name}</span>
                    <ArrowRight className="w-3 h-3 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. Search & Interactive Filter Controls */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-2xs space-y-4">
        {/* Search bar */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by company name, role (e.g. SDE-1, Ninja), or tech stack (e.g. Java, Python, SQL)..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-slate-900 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              Clear
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1 flex items-center gap-1">
            <Filter className="w-3 h-3" />
            Category:
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white font-semibold shadow-2xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Secondary Filters: Difficulty & Tech Stack */}
        <div className="flex flex-wrap items-center gap-3 pt-1 border-t border-slate-100 dark:border-slate-800/80 text-xs">
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-slate-600 dark:text-slate-400">Preparation Level:</span>
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-2.5 py-1 text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
            >
              <option value="All">All Levels</option>
              <option value="Foundation">Foundation (IT Services)</option>
              <option value="Intermediate">Intermediate (Fintech / Consulting)</option>
              <option value="Advanced">Advanced (Tier-1 Tech)</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <span className="font-semibold text-slate-600 dark:text-slate-400">Technology Focus:</span>
            <select
              value={selectedTech}
              onChange={(e) => setSelectedTech(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-2.5 py-1 text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
            >
              <option value="All">All Tech Stacks</option>
              {allTechnologies.map((tech) => (
                <option key={tech} value={tech}>
                  {tech}
                </option>
              ))}
            </select>
          </div>

          {(selectedCategory !== 'All' ||
            selectedDifficulty !== 'All' ||
            selectedTech !== 'All' ||
            searchQuery.trim() !== '' ||
            onlySaved) && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="ml-auto inline-flex items-center space-x-1 text-xs font-semibold text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* 4. Company Cards Grid */}
      {filteredCompanies.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3">
          <Building2 className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
            No matching companies found
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            We couldn't find any companies matching your current search or filters. Try clearing your filters or searching for another company.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Search & Filters</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCompanies.map((company) => {
            const isSaved = savedCompanyIds.includes(company.id);
            const progress = CompanyHubService.calculateOverallProgress(company.id);

            return (
              <div
                key={company.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-2xs hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between space-y-4 group"
              >
                {/* Header with Logo */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-[#F5F7FB] dark:bg-slate-800 border border-[#E8EDF5] dark:border-slate-700 flex items-center justify-center shrink-0 shadow-2xs">
                        <CompanyLogo slug={company.slug} name={company.name} size={32} />
                      </div>
                      <div className="space-y-0.5 min-w-0">
                        <h3 className="text-base font-extrabold text-[#17233B] dark:text-white group-hover:text-[#4778F5] transition-colors truncate">
                          {company.name}
                        </h3>
                        <p className="text-[11px] text-[#718096] dark:text-slate-400 font-medium truncate">
                          {company.category}
                        </p>
                      </div>
                    </div>

                    {/* Bookmark Toggle */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSaveCompany(company.id);
                      }}
                      className={`p-1.5 rounded-lg border transition-colors ${
                        isSaved
                          ? 'bg-amber-50 dark:bg-amber-950/70 border-amber-300 dark:border-amber-700 text-amber-600 dark:text-amber-400'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                      aria-label={isSaved ? 'Remove from saved' : 'Save company'}
                      title={isSaved ? 'Saved company' : 'Save for quick access'}
                    >
                      {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                    </button>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {company.tagline}
                  </p>
                </div>

                {/* Entry Level Roles Highlight */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Common Entry Roles:
                  </span>
                  <div className="space-y-1">
                    {company.entryLevelRoles.slice(0, 2).map((role, idx) => (
                      <div
                        key={idx}
                        className="text-xs flex items-center justify-between text-slate-800 dark:text-slate-200 font-medium bg-slate-50 dark:bg-slate-800/60 px-2 py-1 rounded border border-slate-100 dark:border-slate-800"
                      >
                        <span className="truncate pr-2">{role.title}</span>
                        {role.packageRange && (
                          <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400 shrink-0">
                            {role.packageRange}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Core Tech Stack */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Core Technologies:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {company.coreTechnologies.slice(0, 5).map((tech) => (
                      <span
                        key={tech}
                        className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium"
                      >
                        {tech}
                      </span>
                    ))}
                    {company.coreTechnologies.length > 5 && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 font-medium">
                        +{company.coreTechnologies.length - 5}
                      </span>
                    )}
                  </div>
                </div>

                {/* Recruitment Rounds & Verification */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>{company.hiringProcess.rounds.length} Recruitment Rounds</span>
                    <span className="truncate max-w-[140px] text-right font-medium">
                      {company.hiringProcess.lastVerified}
                    </span>
                  </div>

                  {/* Real Progress Bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        Preparation Completion
                      </span>
                      <span className="font-mono text-blue-600 dark:text-blue-400 font-bold">
                        {progress.percentage}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                        style={{ width: `${progress.percentage}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>{progress.attemptedCount}/{progress.totalQuestions} Questions</span>
                      <span>{progress.solvedCoding}/{progress.totalCoding} Coding Solved</span>
                    </div>
                  </div>
                </div>

                {/* Primary CTA */}
                <button
                  type="button"
                  onClick={() => onSelectCompany(company.id)}
                  className="w-full mt-2 inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition-colors shadow-2xs group-hover:bg-blue-700"
                >
                  <span>Open Preparation Hub</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
