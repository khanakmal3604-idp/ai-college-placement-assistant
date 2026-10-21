import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  GitCompare,
  Building2,
  Briefcase,
  FileText,
  CheckCircle2,
  XCircle,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  Clock,
  Sparkles,
  RotateCcw,
  Info,
  MapPin,
  GraduationCap,
  Layers,
  Scale,
  Plus,
  X,
  Compass,
  Target
} from 'lucide-react';
import {
  NavigationPage,
  UploadedFileMeta,
  PlacementAnalysisResult,
  ResumeAiAnalysis,
  OpportunityInput,
  OpportunityComparisonResult,
  SampleProfilePreset
} from '../../types';
import { compareOpportunities } from '../../services/opportunityComparisonService';
import { useAuth } from '../../context/AuthContext';

interface CompareOpportunitiesPageProps {
  onNavigate: (page: NavigationPage) => void;
  aiAnalysis: ResumeAiAnalysis | null;
  uploadedFile: UploadedFileMeta | null;
  result: PlacementAnalysisResult | null;
  targetCompany: string;
  targetRole: string;
  jobDescription?: string;
  presets?: SampleProfilePreset[];
}

const STORAGE_KEY_PREFIX = 'placementor_compare_opps_';

export const CompareOpportunitiesPage: React.FC<CompareOpportunitiesPageProps> = ({
  onNavigate,
  aiAnalysis,
  uploadedFile,
  result,
  targetCompany,
  targetRole,
  jobDescription = '',
  presets = []
}) => {
  const { user } = useAuth();
  const userId = user?.id || 'guest';
  const STORAGE_KEY = `${STORAGE_KEY_PREFIX}${userId}`;

  // Opportunity A state
  const [oppA, setOppA] = useState<OpportunityInput>(() => {
    return {
      id: 'A',
      company: targetCompany || '',
      role: targetRole || '',
      jobDescription: jobDescription || '',
      requiredSkills: result ? result.skillBreakdown.flatMap(s => [...s.matched, ...s.missing]).slice(0, 8) : ['Data Structures', 'Python', 'SQL', 'Algorithms'],
      eligibleBranches: 'Computer Science, Information Technology, Electronics',
      location: 'Bengaluru / Hybrid',
      experienceRequired: '0-1 years (Campus Hire)',
      salary: '',
      sourceType: result ? 'active_match' : 'user_entered',
      sourceDetails: result ? 'Imported from active Job Matching session' : 'Self-entered by student'
    };
  });

  // Opportunity B state
  const [oppB, setOppB] = useState<OpportunityInput>(() => {
    return {
      id: 'B',
      company: '',
      role: '',
      jobDescription: '',
      requiredSkills: ['JavaScript', 'React', 'Node.js', 'REST APIs', 'SQL'],
      eligibleBranches: 'All Engineering Branches',
      location: 'Hyderabad / On-site',
      experienceRequired: 'Fresher (2025/2026 Batch)',
      salary: '',
      sourceType: 'user_entered',
      sourceDetails: 'Self-entered by student'
    };
  });

  // New skill chip input state
  const [newSkillA, setNewSkillA] = useState('');
  const [newSkillB, setNewSkillB] = useState('');

  // Comparison evaluation state
  const [comparisonResult, setComparisonResult] = useState<OpportunityComparisonResult | null>(null);
  const [isComparing, setIsComparing] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Active view tab: 'edit' or 'results'
  const [activeTab, setActiveTab] = useState<'edit' | 'results'>('edit');

  // Candidate skills pool from actual resume and profile
  const candidateSkills = useMemo(() => {
    const set = new Set<string>();
    if (aiAnalysis?.skills) {
      aiAnalysis.skills.forEach((s) => set.add(s));
    }
    if (result?.strongSkills) {
      result.strongSkills.forEach((s) => set.add(s.name));
    }
    return Array.from(set);
  }, [aiAnalysis, result]);

  // Restore saved opportunities from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.oppA && parsed.oppB) {
          setOppA(parsed.oppA);
          setOppB(parsed.oppB);
          if (parsed.comparisonResult) {
            setComparisonResult(parsed.comparisonResult);
            setActiveTab('results');
          }
        }
      }
    } catch (e) {
      console.error('Failed to restore comparison session from localStorage:', e);
    }
  }, [STORAGE_KEY]);

  // Save changes to localStorage
  const persistSession = useCallback((newOppA: OpportunityInput, newOppB: OpportunityInput, newResult: OpportunityComparisonResult | null) => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          oppA: newOppA,
          oppB: newOppB,
          comparisonResult: newResult,
          savedAt: new Date().toISOString()
        })
      );
    } catch (e) {
      console.error('Failed to persist comparison session:', e);
    }
  }, [STORAGE_KEY]);

  // Import active target into Opportunity A
  const handleImportActiveTargetToA = () => {
    const importedSkills = result
      ? Array.from(new Set([...result.strongSkills.map((s) => s.name), ...result.missingSkills.map((s) => s.name)]))
      : candidateSkills.slice(0, 6);

    const updatedA: OpportunityInput = {
      ...oppA,
      company: targetCompany || oppA.company || 'Current Target',
      role: targetRole || oppA.role || 'Target Role',
      jobDescription: jobDescription || oppA.jobDescription,
      requiredSkills: importedSkills.length > 0 ? importedSkills : oppA.requiredSkills,
      sourceType: 'active_match',
      sourceDetails: 'Imported from active Placementor Job Match session'
    };
    setOppA(updatedA);
    persistSession(updatedA, oppB, null);
    setValidationError(null);
  };

  // Import sample preset
  const handleLoadPreset = (panel: 'A' | 'B', presetIndex: number) => {
    const preset = presets[presetIndex];
    if (!preset) return;

    const presetSkills = Array.from(
      new Set([
        ...preset.result.strongSkills.map((s) => s.name),
        ...preset.result.missingSkills.map((s) => s.name)
      ])
    );

    const updated: OpportunityInput = {
      id: panel,
      company: preset.company,
      role: preset.role,
      jobDescription: preset.jobDescription,
      requiredSkills: presetSkills.length > 0 ? presetSkills : ['Data Structures', 'Python', 'Algorithms'],
      eligibleBranches: 'Computer Science, IT, Electronics & Communication',
      location: preset.company.toLowerCase().includes('google') ? 'Hyderabad / Bengaluru' : 'Gurugram / Hybrid',
      experienceRequired: '0-1 years (Fresher)',
      salary: preset.company.toLowerCase().includes('google') ? '₹18–24 LPA' : '₹12–16 LPA',
      sourceType: 'sample_preset',
      sourceDetails: `Benchmark track: ${preset.title}`
    };

    if (panel === 'A') {
      setOppA(updated);
      persistSession(updated, oppB, null);
    } else {
      setOppB(updated);
      persistSession(oppA, updated, null);
    }
    setValidationError(null);
  };

  // Add skill to chips
  const handleAddSkill = (panel: 'A' | 'B') => {
    const inputVal = panel === 'A' ? newSkillA.trim() : newSkillB.trim();
    if (!inputVal) return;

    if (panel === 'A') {
      if (!oppA.requiredSkills.map((s) => s.toLowerCase()).includes(inputVal.toLowerCase())) {
        const next = { ...oppA, requiredSkills: [...oppA.requiredSkills, inputVal] };
        setOppA(next);
        persistSession(next, oppB, null);
      }
      setNewSkillA('');
    } else {
      if (!oppB.requiredSkills.map((s) => s.toLowerCase()).includes(inputVal.toLowerCase())) {
        const next = { ...oppB, requiredSkills: [...oppB.requiredSkills, inputVal] };
        setOppB(next);
        persistSession(oppA, next, null);
      }
      setNewSkillB('');
    }
  };

  // Remove skill chip
  const handleRemoveSkill = (panel: 'A' | 'B', skillToRemove: string) => {
    if (panel === 'A') {
      const next = { ...oppA, requiredSkills: oppA.requiredSkills.filter((s) => s !== skillToRemove) };
      setOppA(next);
      persistSession(next, oppB, null);
    } else {
      const next = { ...oppB, requiredSkills: oppB.requiredSkills.filter((s) => s !== skillToRemove) };
      setOppB(next);
      persistSession(oppA, next, null);
    }
  };

  // Run comparison
  const handleCompare = () => {
    setValidationError(null);

    // Validation
    if (!oppA.company?.trim() || !oppA.role?.trim()) {
      setValidationError('Please provide both Company Name and Target Role for Opportunity A.');
      return;
    }
    if (!oppB.company?.trim() || !oppB.role?.trim()) {
      setValidationError('Please provide both Company Name and Target Role for Opportunity B.');
      return;
    }
    if (oppA.requiredSkills.length === 0) {
      setValidationError('Opportunity A must have at least one required skill specified.');
      return;
    }
    if (oppB.requiredSkills.length === 0) {
      setValidationError('Opportunity B must have at least one required skill specified.');
      return;
    }

    setIsComparing(true);

    // Run comparison service
    setTimeout(() => {
      try {
        const res = compareOpportunities(
          oppA,
          oppB,
          candidateSkills,
          aiAnalysis?.education,
          aiAnalysis?.workExperience
        );
        setComparisonResult(res);
        persistSession(oppA, oppB, res);
        setActiveTab('results');
      } catch (err: any) {
        console.error('Error comparing opportunities:', err);
        setValidationError('Failed to generate comparison. Please check input formats.');
      } finally {
        setIsComparing(false);
      }
    }, 400);
  };

  // Reset comparison
  const handleReset = () => {
    if (window.confirm('Reset both opportunities to default blank templates?')) {
      const defaultA: OpportunityInput = {
        id: 'A',
        company: '',
        role: '',
        jobDescription: '',
        requiredSkills: ['Data Structures', 'Python', 'SQL'],
        eligibleBranches: '',
        location: '',
        experienceRequired: '',
        salary: '',
        sourceType: 'user_entered',
        sourceDetails: 'Self-entered'
      };
      const defaultB: OpportunityInput = {
        id: 'B',
        company: '',
        role: '',
        jobDescription: '',
        requiredSkills: ['JavaScript', 'React', 'Node.js'],
        eligibleBranches: '',
        location: '',
        experienceRequired: '',
        salary: '',
        sourceType: 'user_entered',
        sourceDetails: 'Self-entered'
      };
      setOppA(defaultA);
      setOppB(defaultB);
      setComparisonResult(null);
      setActiveTab('edit');
      setValidationError(null);
      persistSession(defaultA, defaultB, null);
    }
  };

  return (
    <div id="compare-opportunities-page" className="space-y-8 animate-fadeIn">
      {/* 1. Page Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                <GitCompare className="w-3.5 h-3.5" />
                Dual Opportunity Comparison
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Objective Skill-Gap & Effort Analysis
              </span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Compare Placement Opportunities
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Side-by-side technical evaluation contrasting requirements, missing skills, branch eligibility, and preparation effort against your active profile.
            </p>
          </div>

          {/* Action Tabs & Controls */}
          <div className="flex items-center gap-2 self-start lg:self-auto">
            <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-lg flex items-center gap-1">
              <button
                type="button"
                onClick={() => setActiveTab('edit')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  activeTab === 'edit'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                1. Edit Opportunities
              </button>
              <button
                type="button"
                onClick={() => {
                  if (comparisonResult) setActiveTab('results');
                  else handleCompare();
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  activeTab === 'results'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                2. Comparison Results
              </button>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              title="Reset comparison inputs"
              aria-label="Reset comparison inputs"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Candidate Context Pill */}
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700 dark:text-slate-300">Active Profile Context:</span>
            <span>{uploadedFile ? uploadedFile.name : 'No Resume Uploaded'}</span>
            <span>•</span>
            <span>{candidateSkills.length} Verified Profile Skills</span>
            {aiAnalysis?.education?.[0] && (
              <>
                <span>•</span>
                <span>Degree: {aiAnalysis.education[0].degree}</span>
              </>
            )}
          </div>

          {candidateSkills.length === 0 && (
            <button
              type="button"
              onClick={() => onNavigate('resume-analysis')}
              className="text-blue-600 dark:text-blue-400 font-semibold hover:underline inline-flex items-center gap-1"
            >
              Upload Resume to Enable Automatic Skill Matching
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Validation Error Banner */}
      {validationError && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 flex items-center justify-between gap-3 text-rose-800 dark:text-rose-300 text-xs sm:text-sm animate-fadeIn">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{validationError}</span>
          </div>
          <button
            type="button"
            onClick={() => setValidationError(null)}
            className="text-rose-600 hover:text-rose-800 font-semibold text-xs"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 2. Opportunities Setup Panels (Tab: Edit) */}
      {activeTab === 'edit' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Panel A: Opportunity A */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                    A
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      Opportunity A
                    </h2>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Primary Target or Campus Company
                    </span>
                  </div>
                </div>

                {/* Source Badge */}
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase ${
                      oppA.sourceType === 'active_match'
                        ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                        : oppA.sourceType === 'sample_preset'
                        ? 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {oppA.sourceType === 'active_match'
                      ? 'Active Match'
                      : oppA.sourceType === 'sample_preset'
                      ? 'Benchmark Sample'
                      : 'User-Entered'}
                  </span>
                </div>
              </div>

              {/* Quick Preset / Import Actions */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {(targetCompany || result) && (
                  <button
                    type="button"
                    onClick={handleImportActiveTargetToA}
                    className="px-2.5 py-1 text-xs font-semibold rounded bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900 border border-blue-200 dark:border-blue-800 transition-colors"
                  >
                    Import Active Session Target
                  </button>
                )}
                {presets.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleLoadPreset('A', 0)}
                    className="px-2.5 py-1 text-xs font-medium rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    Load Sample: {presets[0]?.company || 'Google'}
                  </button>
                )}
              </div>

              {/* Input Fields */}
              <div className="space-y-3 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Company Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="e.g., Google, Infosys, Cisco"
                      value={oppA.company}
                      onChange={(e) => {
                        setOppA({ ...oppA, company: e.target.value, sourceType: 'user_entered' });
                        persistSession({ ...oppA, company: e.target.value, sourceType: 'user_entered' }, oppB, null);
                      }}
                      className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Job Title / Target Role <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="e.g., Software Development Engineer - I"
                      value={oppA.role}
                      onChange={(e) => {
                        setOppA({ ...oppA, role: e.target.value });
                        persistSession({ ...oppA, role: e.target.value }, oppB, null);
                      }}
                      className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Required Skills Checklist <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex flex-wrap gap-1.5 p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 min-h-[42px]">
                    {oppA.requiredSkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill('A', skill)}
                          className="text-slate-400 hover:text-rose-600"
                          aria-label={`Remove ${skill}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>

                  {/* Add skill chip inline */}
                  <div className="flex items-center gap-2 mt-2">
                    <input
                      type="text"
                      placeholder="Type skill & press Enter (e.g., Docker, Spring Boot)"
                      value={newSkillA}
                      onChange={(e) => setNewSkillA(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddSkill('A');
                        }
                      }}
                      className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddSkill('A')}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 flex items-center gap-1 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add
                    </button>
                  </div>
                </div>

                {/* Additional Metadata Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Eligible Branches (if specified)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., CS, IT, ECE (or leave blank)"
                      value={oppA.eligibleBranches}
                      onChange={(e) => {
                        setOppA({ ...oppA, eligibleBranches: e.target.value });
                        persistSession({ ...oppA, eligibleBranches: e.target.value }, oppB, null);
                      }}
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Location / Work Setup
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Bengaluru / Hybrid"
                      value={oppA.location}
                      onChange={(e) => {
                        setOppA({ ...oppA, location: e.target.value });
                        persistSession({ ...oppA, location: e.target.value }, oppB, null);
                      }}
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Required Experience
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., 0-1 years / Fresher"
                      value={oppA.experienceRequired}
                      onChange={(e) => {
                        setOppA({ ...oppA, experienceRequired: e.target.value });
                        persistSession({ ...oppA, experienceRequired: e.target.value }, oppB, null);
                      }}
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1 flex items-center justify-between">
                      <span>Salary / CTC</span>
                      <span className="text-[10px] text-slate-400">Reliable Source Only</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., ₹14 LPA (leave blank if unknown)"
                      value={oppA.salary}
                      onChange={(e) => {
                        setOppA({ ...oppA, salary: e.target.value });
                        persistSession({ ...oppA, salary: e.target.value }, oppB, null);
                      }}
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Job Description (Optional Context)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Paste job description snippets to preserve requirement context..."
                    value={oppA.jobDescription}
                    onChange={(e) => {
                      setOppA({ ...oppA, jobDescription: e.target.value });
                      persistSession({ ...oppA, jobDescription: e.target.value }, oppB, null);
                    }}
                    className="w-full p-2.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Panel B: Opportunity B */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-purple-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                    B
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      Opportunity B
                    </h2>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Alternative Offer or Off-Campus Application
                    </span>
                  </div>
                </div>

                {/* Source Badge */}
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase ${
                      oppB.sourceType === 'sample_preset'
                        ? 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {oppB.sourceType === 'sample_preset' ? 'Benchmark Sample' : 'User-Entered'}
                  </span>
                </div>
              </div>

              {/* Quick Preset Actions */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {presets.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleLoadPreset('B', 1)}
                    className="px-2.5 py-1 text-xs font-medium rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    Load Sample: {presets[1]?.company || 'Amazon'}
                  </button>
                )}
                {presets.length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleLoadPreset('B', 2)}
                    className="px-2.5 py-1 text-xs font-medium rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    Load Sample: {presets[2]?.company || 'Microsoft'}
                  </button>
                )}
              </div>

              {/* Input Fields */}
              <div className="space-y-3 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Company Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="e.g., Amazon, Microsoft, TCS Digital"
                      value={oppB.company}
                      onChange={(e) => {
                        setOppB({ ...oppB, company: e.target.value, sourceType: 'user_entered' });
                        persistSession(oppA, { ...oppB, company: e.target.value, sourceType: 'user_entered' }, null);
                      }}
                      className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Job Title / Target Role <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="e.g., Graduate Engineering Trainee / Frontend Dev"
                      value={oppB.role}
                      onChange={(e) => {
                        setOppB({ ...oppB, role: e.target.value });
                        persistSession(oppA, { ...oppB, role: e.target.value }, null);
                      }}
                      className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Required Skills Checklist <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex flex-wrap gap-1.5 p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 min-h-[42px]">
                    {oppB.requiredSkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill('B', skill)}
                          className="text-slate-400 hover:text-rose-600"
                          aria-label={`Remove ${skill}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>

                  {/* Add skill chip inline */}
                  <div className="flex items-center gap-2 mt-2">
                    <input
                      type="text"
                      placeholder="Type skill & press Enter (e.g., AWS, GraphQL)"
                      value={newSkillB}
                      onChange={(e) => setNewSkillB(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddSkill('B');
                        }
                      }}
                      className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddSkill('B')}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 flex items-center gap-1 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add
                    </button>
                  </div>
                </div>

                {/* Additional Metadata Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Eligible Branches (if specified)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., All Engineering Branches"
                      value={oppB.eligibleBranches}
                      onChange={(e) => {
                        setOppB({ ...oppB, eligibleBranches: e.target.value });
                        persistSession(oppA, { ...oppB, eligibleBranches: e.target.value }, null);
                      }}
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Location / Work Setup
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Remote / Hyderabad"
                      value={oppB.location}
                      onChange={(e) => {
                        setOppB({ ...oppB, location: e.target.value });
                        persistSession(oppA, { ...oppB, location: e.target.value }, null);
                      }}
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Required Experience
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Fresher / 0 years"
                      value={oppB.experienceRequired}
                      onChange={(e) => {
                        setOppB({ ...oppB, experienceRequired: e.target.value });
                        persistSession(oppA, { ...oppB, experienceRequired: e.target.value }, null);
                      }}
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1 flex items-center justify-between">
                      <span>Salary / CTC</span>
                      <span className="text-[10px] text-slate-400">Reliable Source Only</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., ₹10 LPA (leave blank if unknown)"
                      value={oppB.salary}
                      onChange={(e) => {
                        setOppB({ ...oppB, salary: e.target.value });
                        persistSession(oppA, { ...oppB, salary: e.target.value }, null);
                      }}
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Job Description (Optional Context)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Paste job description snippets to preserve requirement context..."
                    value={oppB.jobDescription}
                    onChange={(e) => {
                      setOppB({ ...oppB, jobDescription: e.target.value });
                      persistSession(oppA, { ...oppB, jobDescription: e.target.value }, null);
                    }}
                    className="w-full p-2.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 resize-none"
                  />
                </div>
              </div>
            </div>

          </div>

          {/* Action Center: Compare Opportunities Button */}
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-slate-600 dark:text-slate-400 max-w-xl">
              <span className="font-semibold text-slate-900 dark:text-white">Objective Evaluation:</span> We contrast each opportunity against your verified skills, calculate rule-based preparation effort, check branch eligibility, and outline balanced trade-offs.
            </div>

            <button
              type="button"
              onClick={handleCompare}
              disabled={isComparing}
              className="px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold text-sm shadow-xs flex items-center gap-2 transition-all cursor-pointer shrink-0"
            >
              {isComparing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Evaluating Alignment...</span>
                </>
              ) : (
                <>
                  <Scale className="w-4 h-4" />
                  <span>Compare Both Opportunities</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* 3. Side-by-Side Comparison Results View (Tab: Results) */}
      {activeTab === 'results' && comparisonResult && (
        <div className="space-y-6">
          
          {/* A. Recommendation & Balanced Trade-off Header Banner */}
          <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white rounded-xl p-6 shadow-sm border border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-200 border border-blue-400/30">
                <Sparkles className="w-3.5 h-3.5 text-blue-300" />
                Comparative Strategic Assessment
              </div>
              <span className="text-xs text-slate-400">
                Generated {new Date(comparisonResult.comparedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                {comparisonResult.recommendationHeadline}
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed mt-2 max-w-4xl">
                {comparisonResult.recommendationAnalysis}
              </p>
            </div>

            {/* Key Tradeoff Points */}
            {comparisonResult.tradeoffs.length > 0 && (
              <div className="pt-3 border-t border-slate-800/80 space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Critical Differentiators & Trade-offs:
                </span>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-slate-200">
                  {comparisonResult.tradeoffs.map((t, idx) => (
                    <li key={idx} className="flex items-start gap-2 bg-slate-800/40 p-2 rounded-lg border border-slate-700/60">
                      <span className="text-blue-400 font-bold shrink-0">•</span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Honest Disclaimer */}
            <div className="pt-2 text-[11px] text-slate-400 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{comparisonResult.disclaimer}</span>
            </div>
          </div>

          {/* B. Aligned Side-by-Side Comparison Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Card A */}
            <div className={`bg-white dark:bg-slate-900 border rounded-xl shadow-xs p-6 space-y-5 ${
              comparisonResult.recommendedOpportunity === 'A'
                ? 'border-blue-400 dark:border-blue-600 ring-2 ring-blue-100 dark:ring-blue-950/40'
                : 'border-slate-200 dark:border-slate-800'
            }`}>
              {/* Header */}
              <div className="flex items-start justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-base shadow-xs shrink-0">
                    A
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {oppA.company || 'Company A'}
                    </h3>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      {oppA.role || 'Role A'}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                    {comparisonResult.metricA.fitScoreEstimate}% Fit Estimate
                  </span>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {oppA.sourceType === 'active_match' ? 'Active Match' : oppA.sourceType === 'sample_preset' ? 'Benchmark' : 'User Entry'}
                  </div>
                </div>
              </div>

              {/* Metric 1: Preparation Effort (Low/Med/High) */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Estimated Preparation Effort
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                      comparisonResult.metricA.preparationEffort === 'Low'
                        ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                        : comparisonResult.metricA.preparationEffort === 'Medium'
                        ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                        : 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                    }`}
                  >
                    {comparisonResult.metricA.preparationEffort} Effort
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {comparisonResult.metricA.effortRationale}
                </p>
              </div>

              {/* Metric 2: Skills You Already Have */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Matched Skills ({comparisonResult.metricA.matchedSkills.length})
                  </span>
                  <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                    Verified in Profile
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {comparisonResult.metricA.matchedSkills.length > 0 ? (
                    comparisonResult.metricA.matchedSkills.map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                      >
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        {s}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400 italic">No direct profile skill matches detected.</span>
                  )}
                </div>
              </div>

              {/* Metric 3: Missing Required Skills */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Missing Required Skills ({comparisonResult.metricA.missingSkills.length})
                  </span>
                  <span className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">
                    Gaps to Bridge
                  </span>
                </div>
                <div className="space-y-1.5">
                  {comparisonResult.metricA.missingSkills.length > 0 ? (
                    comparisonResult.metricA.missingSkills.map((gap) => (
                      <div
                        key={gap.name}
                        className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-800 dark:text-slate-200">
                          <XCircle className="w-3.5 h-3.5 text-rose-500" />
                          <span>{gap.name}</span>
                        </div>
                        <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold uppercase bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                          {gap.impact} Priority
                        </span>
                      </div>
                    ))
                  ) : (
                    <span className="text-xs text-emerald-600 dark:text-emerald-400">
                      All specified required skills matched in candidate profile.
                    </span>
                  )}
                </div>
              </div>

              {/* Metric 4: Transferable Skills */}
              {comparisonResult.metricA.transferableSkills.length > 0 && (
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Related / Transferable Proficiencies
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {comparisonResult.metricA.transferableSkills.map((trans, idx) => (
                      <span
                        key={idx}
                        className="text-xs px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-mono"
                      >
                        {trans}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Metric 5: Branch Eligibility */}
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/80 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Branch Eligibility
                  </span>
                  <span
                    className={`font-bold ${
                      comparisonResult.metricA.branchEligibility === 'Eligible'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : comparisonResult.metricA.branchEligibility === 'Not eligible'
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {comparisonResult.metricA.branchEligibility}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {comparisonResult.metricA.branchReason}
                </p>
              </div>

              {/* Metric 6: Logistics & Requirements */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/20">
                  <span className="text-[10px] font-medium text-slate-400 uppercase">Location & Setup</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                    {oppA.location || 'Unknown / Not Provided'}
                  </p>
                </div>
                <div className="p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/20">
                  <span className="text-[10px] font-medium text-slate-400 uppercase">Experience Requirement</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                    {oppA.experienceRequired || 'Unknown / Not Provided'}
                  </p>
                </div>
                <div className="p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/20 col-span-2">
                  <span className="text-[10px] font-medium text-slate-400 uppercase">Compensation / CTC</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                    {oppA.salary ? oppA.salary : 'Not provided / Unknown from campus posting'}
                  </p>
                </div>
              </div>

              {/* Unknown Information Flag */}
              {comparisonResult.metricA.unknownFields.length > 0 && (
                <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-amber-800 dark:text-amber-300 space-y-1">
                  <span className="font-semibold">Unverified / Missing Information:</span>
                  <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                    {comparisonResult.metricA.unknownFields.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Direct Module Action */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('preparation-plan')}
                  className="w-full py-2 px-3 rounded-lg bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900 text-blue-700 dark:text-blue-300 font-semibold text-xs border border-blue-200 dark:border-blue-800 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Open Preparation Plan for this Stack</span>
                </button>
              </div>
            </div>

            {/* Card B */}
            <div className={`bg-white dark:bg-slate-900 border rounded-xl shadow-xs p-6 space-y-5 ${
              comparisonResult.recommendedOpportunity === 'B'
                ? 'border-purple-400 dark:border-purple-600 ring-2 ring-purple-100 dark:ring-purple-950/40'
                : 'border-slate-200 dark:border-slate-800'
            }`}>
              {/* Header */}
              <div className="flex items-start justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold text-base shadow-xs shrink-0">
                    B
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {oppB.company || 'Company B'}
                    </h3>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      {oppB.role || 'Role B'}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs font-bold text-purple-600 dark:text-purple-400">
                    {comparisonResult.metricB.fitScoreEstimate}% Fit Estimate
                  </span>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {oppB.sourceType === 'sample_preset' ? 'Benchmark' : 'User Entry'}
                  </div>
                </div>
              </div>

              {/* Metric 1: Preparation Effort (Low/Med/High) */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Estimated Preparation Effort
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                      comparisonResult.metricB.preparationEffort === 'Low'
                        ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                        : comparisonResult.metricB.preparationEffort === 'Medium'
                        ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                        : 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                    }`}
                  >
                    {comparisonResult.metricB.preparationEffort} Effort
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {comparisonResult.metricB.effortRationale}
                </p>
              </div>

              {/* Metric 2: Skills You Already Have */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Matched Skills ({comparisonResult.metricB.matchedSkills.length})
                  </span>
                  <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                    Verified in Profile
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {comparisonResult.metricB.matchedSkills.length > 0 ? (
                    comparisonResult.metricB.matchedSkills.map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                      >
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        {s}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400 italic">No direct profile skill matches detected.</span>
                  )}
                </div>
              </div>

              {/* Metric 3: Missing Required Skills */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Missing Required Skills ({comparisonResult.metricB.missingSkills.length})
                  </span>
                  <span className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">
                    Gaps to Bridge
                  </span>
                </div>
                <div className="space-y-1.5">
                  {comparisonResult.metricB.missingSkills.length > 0 ? (
                    comparisonResult.metricB.missingSkills.map((gap) => (
                      <div
                        key={gap.name}
                        className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-800 dark:text-slate-200">
                          <XCircle className="w-3.5 h-3.5 text-rose-500" />
                          <span>{gap.name}</span>
                        </div>
                        <span className="text-[10px] px-1.5 py-0.5 rounded font-semibold uppercase bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                          {gap.impact} Priority
                        </span>
                      </div>
                    ))
                  ) : (
                    <span className="text-xs text-emerald-600 dark:text-emerald-400">
                      All specified required skills matched in candidate profile.
                    </span>
                  )}
                </div>
              </div>

              {/* Metric 4: Transferable Skills */}
              {comparisonResult.metricB.transferableSkills.length > 0 && (
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Related / Transferable Proficiencies
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {comparisonResult.metricB.transferableSkills.map((trans, idx) => (
                      <span
                        key={idx}
                        className="text-xs px-2 py-0.5 rounded bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 font-mono"
                      >
                        {trans}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Metric 5: Branch Eligibility */}
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/80 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Branch Eligibility
                  </span>
                  <span
                    className={`font-bold ${
                      comparisonResult.metricB.branchEligibility === 'Eligible'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : comparisonResult.metricB.branchEligibility === 'Not eligible'
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {comparisonResult.metricB.branchEligibility}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {comparisonResult.metricB.branchReason}
                </p>
              </div>

              {/* Metric 6: Logistics & Requirements */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/20">
                  <span className="text-[10px] font-medium text-slate-400 uppercase">Location & Setup</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                    {oppB.location || 'Unknown / Not Provided'}
                  </p>
                </div>
                <div className="p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/20">
                  <span className="text-[10px] font-medium text-slate-400 uppercase">Experience Requirement</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                    {oppB.experienceRequired || 'Unknown / Not Provided'}
                  </p>
                </div>
                <div className="p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/20 col-span-2">
                  <span className="text-[10px] font-medium text-slate-400 uppercase">Compensation / CTC</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                    {oppB.salary ? oppB.salary : 'Not provided / Unknown from campus posting'}
                  </p>
                </div>
              </div>

              {/* Unknown Information Flag */}
              {comparisonResult.metricB.unknownFields.length > 0 && (
                <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-amber-800 dark:text-amber-300 space-y-1">
                  <span className="font-semibold">Unverified / Missing Information:</span>
                  <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                    {comparisonResult.metricB.unknownFields.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Direct Module Action */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('job-matching')}
                  className="w-full py-2 px-3 rounded-lg bg-purple-50 dark:bg-purple-950/60 hover:bg-purple-100 dark:hover:bg-purple-900 text-purple-700 dark:text-purple-300 font-semibold text-xs border border-purple-200 dark:border-purple-800 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Target className="w-3.5 h-3.5" />
                  <span>Run Full ATS Match Analysis for B</span>
                </button>
              </div>
            </div>

          </div>

          {/* C. Bottom Action Bar */}
          <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Want to adjust opportunity requirements or add more skills?
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Switch back to edit mode to update requirements, add extra tech stacks, or test another company.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('edit')}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
              >
                Modify Opportunity Details
              </button>
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors cursor-pointer"
              >
                Back to Overview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
