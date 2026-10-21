import React, { useState } from 'react';
import {
  X,
  Sparkles,
  FileText,
  MessageSquare,
  Wand2,
  Upload,
  ArrowRight,
  AlertCircle,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { GeneratedResumeData, UploadedFileMeta } from '../../types';

interface ResumeCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (mode: 'details' | 'prompt' | 'improve', payload: any) => Promise<void>;
  isLoading: boolean;
  uploadedFile?: UploadedFileMeta | null;
  extractedText?: string;
  defaultTargetRole?: string;
  defaultTargetCompany?: string;
}

export const ResumeCreationModal: React.FC<ResumeCreationModalProps> = ({
  isOpen,
  onClose,
  onGenerate,
  isLoading,
  uploadedFile,
  extractedText = '',
  defaultTargetRole = '',
  defaultTargetCompany = ''
}) => {
  const [activeMode, setActiveMode] = useState<'details' | 'prompt' | 'improve'>('details');

  // Mode A Form State
  const [detailsRole, setDetailsRole] = useState(defaultTargetRole || 'Software Engineer');
  const [detailsCompany, setDetailsCompany] = useState(defaultTargetCompany || '');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [degree, setDegree] = useState('B.Tech in Computer Science & Engineering');
  const [college, setCollege] = useState('');
  const [gradYear, setGradYear] = useState('2025');
  const [cgpa, setCgpa] = useState('');
  const [skillsStr, setSkillsStr] = useState('Python, JavaScript, React, SQL, Git');
  const [project1Title, setProject1Title] = useState('');
  const [project1Desc, setProject1Desc] = useState('');
  const [hasWorkExperience, setHasWorkExperience] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [internRole, setInternRole] = useState('');

  // Mode B Prompt State
  const [promptText, setPromptText] = useState('');
  const [promptRole, setPromptRole] = useState('Software Engineer');

  // Mode C Improve State
  const [existingText, setExistingText] = useState(extractedText || uploadedFile?.extractedText || '');
  const [improveRole, setImproveRole] = useState(defaultTargetRole || 'Software Engineer');
  const [improveGoal, setImproveGoal] = useState('Enhance bullet points with action verbs and optimize ATS keyword indexability');

  if (!isOpen) return null;

  const quickPrompts = [
    {
      title: 'Fresher B.Tech CSE (Full Stack)',
      prompt: 'Create an ATS-friendly fresher resume for a B.Tech Computer Science student with React, TypeScript, Node.js, and PostgreSQL skills. Built a campus portal project and seeking Full Stack or Backend SDE campus placements.'
    },
    {
      title: 'Data Analyst / ML Fresher',
      prompt: 'Create an ATS-friendly fresher resume for a student targeting Data Analyst and Associate ML Engineer roles with Python, SQL, Pandas, Tableau, and Scikit-Learn skills. Includes an exploratory data analysis project.'
    },
    {
      title: 'Java / Backend Engineer',
      prompt: 'Create an ATS-friendly fresher resume for a software engineering graduate with strong Java, Spring Boot, Data Structures & Algorithms, and REST API skills applying for enterprise campus drives.'
    }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (activeMode === 'details') {
      const payload = {
        targetRole: detailsRole.trim() || 'Software Engineer',
        targetCompany: detailsCompany.trim(),
        contact: {
          fullName: fullName.trim() || 'Your Name',
          email: email.trim(),
          phone: phone.trim(),
          location: location.trim(),
        },
        education: college.trim() || degree.trim() ? [
          {
            institution: college.trim(),
            degree: degree.trim() || 'Bachelor of Technology',
            fieldOfStudy: 'Computer Science & Engineering',
            endYear: gradYear.trim(),
            cgpaOrPercentage: cgpa.trim() ? `${cgpa.trim()} CGPA` : undefined,
          }
        ] : [],
        skills: skillsStr.split(',').map(s => s.trim()).filter(Boolean),
        projects: project1Title.trim() ? [
          {
            title: project1Title.trim(),
            technologies: ['React', 'Node.js', 'SQL'],
            role: 'Lead Developer',
            bullets: project1Desc.trim() ? [project1Desc.trim()] : []
          }
        ] : [],
        experience: hasWorkExperience && companyName.trim() ? [
          {
            company: companyName.trim(),
            role: internRole.trim() || 'Engineering Intern',
            startDate: 'Jun 2024',
            endDate: 'Aug 2024',
            bullets: ['Collaborated with development team on feature releases and unit testing.']
          }
        ] : []
      };
      await onGenerate('details', payload);
    } else if (activeMode === 'prompt') {
      const payload = {
        prompt: promptText.trim(),
        targetRole: promptRole.trim() || 'Software Engineer'
      };
      await onGenerate('prompt', payload);
    } else {
      // Mode C: Improve
      const payload = {
        existingResumeText: existingText.trim(),
        targetRole: improveRole.trim() || 'Software Engineer',
        focusGoal: improveGoal.trim()
      };
      await onGenerate('improve', payload);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                AI Resume Builder
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Choose a creation mode to generate an ATS-optimized resume draft
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector Tabs */}
        <div className="grid grid-cols-3 border-b border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-850 p-1.5 gap-1.5 m-4 sm:m-6 rounded-2xl">
          <button
            type="button"
            onClick={() => setActiveMode('details')}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2 cursor-pointer ${
              activeMode === 'details'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span className="truncate">Skills & Details</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMode('prompt')}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2 cursor-pointer ${
              activeMode === 'prompt'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span className="truncate">Natural Prompt</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMode('improve')}
            className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2 cursor-pointer ${
              activeMode === 'improve'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span className="truncate">Improve Existing</span>
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="px-5 sm:px-6 pb-6 space-y-4 max-h-[60vh] overflow-y-auto scrollbar-thin">
          
          {/* ==========================================
              MODE A: CREATE FROM SKILLS & DETAILS
          ========================================== */}
          {activeMode === 'details' && (
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-blue-50/60 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900/60 text-xs text-blue-800 dark:text-blue-300">
                Provide your core academic and project highlights. The AI will structure them into ATS-compliant bullet points.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                    Target Job Role *
                  </label>
                  <input
                    type="text"
                    required
                    value={detailsRole}
                    onChange={(e) => setDetailsRole(e.target.value)}
                    placeholder="e.g. Software Engineer / Data Analyst"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                    Target Company (Optional)
                  </label>
                  <input
                    type="text"
                    value={detailsCompany}
                    onChange={(e) => setDetailsCompany(e.target.value)}
                    placeholder="e.g. Google, TCS, Infosys, Campus Drive"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Candidate Name"
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@university.edu"
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    College / University *
                  </label>
                  <input
                    type="text"
                    required
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    placeholder="e.g. National Institute of Technology"
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Grad Year *
                    </label>
                    <input
                      type="text"
                      required
                      value={gradYear}
                      onChange={(e) => setGradYear(e.target.value)}
                      placeholder="2025"
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      CGPA / %
                    </label>
                    <input
                      type="text"
                      value={cgpa}
                      onChange={(e) => setCgpa(e.target.value)}
                      placeholder="8.5 / 10"
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Key Technical Skills (comma-separated) *
                </label>
                <input
                  type="text"
                  required
                  value={skillsStr}
                  onChange={(e) => setSkillsStr(e.target.value)}
                  placeholder="Python, Java, React, SQL, Git, Docker, Data Structures..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Featured Project Title & Short Description
                </label>
                <input
                  type="text"
                  value={project1Title}
                  onChange={(e) => setProject1Title(e.target.value)}
                  placeholder="e.g. Smart Campus Placement Tracker"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
                <textarea
                  rows={2}
                  value={project1Desc}
                  onChange={(e) => setProject1Desc(e.target.value)}
                  placeholder="Briefly describe what it does and your contributions..."
                  className="w-full p-2.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              {/* Fresher toggle for experience */}
              <div className="pt-2 flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="chk-has-exp"
                    checked={hasWorkExperience}
                    onChange={(e) => setHasWorkExperience(e.target.checked)}
                    className="w-4 h-4 rounded text-blue-600 border-slate-300"
                  />
                  <label htmlFor="chk-has-exp" className="text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">
                    I have internship or work experience
                  </label>
                </div>
                <span className="text-[11px] text-slate-400">
                  {hasWorkExperience ? 'Experience enabled' : 'Fresher resume mode'}
                </span>
              </div>

              {hasWorkExperience && (
                <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Company Name:
                    </label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Infosys, StartUp Inc."
                      className="w-full px-2.5 py-1 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Internship Role:
                    </label>
                    <input
                      type="text"
                      value={internRole}
                      onChange={(e) => setInternRole(e.target.value)}
                      placeholder="e.g. SDE Intern"
                      className="w-full px-2.5 py-1 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==========================================
              MODE B: CREATE FROM PROMPT
          ========================================== */}
          {activeMode === 'prompt' && (
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-purple-50/60 dark:bg-purple-950/40 border border-purple-200/80 dark:border-purple-900/60 text-xs text-purple-900 dark:text-purple-300">
                Describe your target profile and qualifications in plain English. The AI will extract relevant competencies and write an ATS-friendly resume draft.
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                  Target Job Role *
                </label>
                <input
                  type="text"
                  required
                  value={promptRole}
                  onChange={(e) => setPromptRole(e.target.value)}
                  placeholder="e.g. Software Engineer, Machine Learning Engineer"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-700 dark:text-slate-300 mb-1.5">
                  Your Resume Description *
                </label>
                <textarea
                  rows={5}
                  required
                  value={promptText}
                  onChange={(e) => setPromptText(e.target.value)}
                  placeholder="e.g. Create an ATS-friendly fresher resume for a B.Tech ECE student with Python, SQL, and Machine Learning skills. I built an automated attendance system using computer vision and want to apply for Software Developer roles in campus drives..."
                  className="w-full p-3.5 text-xs rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white leading-relaxed focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Quick Starter Prompts */}
              <div>
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-2">
                  Or click one of these sample templates to get started:
                </p>
                <div className="space-y-2">
                  {quickPrompts.map((qp, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setPromptText(qp.prompt);
                        if (idx === 1) setPromptRole('Data Analyst');
                      }}
                      className="w-full text-left p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 bg-slate-50/50 dark:bg-slate-800/40 text-xs text-slate-700 dark:text-slate-300 transition-colors flex items-center justify-between group cursor-pointer"
                    >
                      <span className="font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                        {qp.title}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-1 transition-transform" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==========================================
              MODE C: IMPROVE EXISTING RESUME
          ========================================== */}
          {activeMode === 'improve' && (
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-900/60 text-xs text-emerald-900 dark:text-emerald-300">
                Enhance your existing resume with active power verbs, quantified metrics, and clean ATS taxonomy without fabricating false facts.
              </div>

              {/* Shortcut if user has extracted resume text */}
              {(extractedText || uploadedFile?.extractedText) && (
                <div className="flex items-center justify-between p-3 rounded-xl bg-blue-50/80 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span className="text-xs font-semibold text-blue-900 dark:text-blue-200">
                      Uploaded resume text found ({uploadedFile?.name || 'Resume.pdf'})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setExistingText(extractedText || uploadedFile?.extractedText || '')}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-blue-600 text-white hover:bg-blue-700 transition-colors cursor-pointer shrink-0"
                  >
                    Import Extracted Text
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                    Target Role for Optimization *
                  </label>
                  <input
                    type="text"
                    required
                    value={improveRole}
                    onChange={(e) => setImproveRole(e.target.value)}
                    placeholder="e.g. Backend Software Engineer"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                    Primary Improvement Objective
                  </label>
                  <select
                    value={improveGoal}
                    onChange={(e) => setImproveGoal(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Enhance bullet points with action verbs and optimize ATS keyword indexability">
                      Action Verbs & ATS Readability
                    </option>
                    <option value="Reorganize technical skills into clear categories and highlight project metrics">
                      Skill Categorization & Project Metrics
                    </option>
                    <option value="Tailor summary and technical vocabulary for campus placement drives">
                      Campus Placement Drive Alignment
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                  Existing Resume Text *
                </label>
                <textarea
                  rows={6}
                  required
                  value={existingText}
                  onChange={(e) => setExistingText(e.target.value)}
                  placeholder="Paste your raw resume text here or import from an uploaded PDF..."
                  className="w-full p-3.5 text-xs rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono leading-relaxed focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          )}

          {/* Action Footer */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating Resume Draft...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {activeMode === 'improve' ? 'Generate Improved Resume' : 'Generate ATS Resume Draft'}
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
