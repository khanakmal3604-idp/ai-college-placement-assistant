import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Download,
  RotateCcw,
  Printer,
  Copy,
  Check,
  AlertTriangle,
  ArrowRight,
  Loader2,
  Eye,
  Share2,
  FileCheck2,
  RefreshCw
} from 'lucide-react';
import {
  GeneratedResumeData,
  NavigationPage,
  ResumeTemplateType,
  ResumeSpacingType,
  ResumeFontType,
  UploadedFileMeta
} from '../../types';
import { ResumePreview } from '../resume/ResumePreview';
import { ResumeEditor, ResumeEditorTab } from '../resume/ResumeEditor';
import { ResumeCreationModal } from '../resume/ResumeCreationModal';
import { PdfPreviewModal } from '../resume/PdfPreviewModal';
import {
  downloadResumePdf,
  createResumePdfPreviewUrl,
  shareResumePdf
} from '../../utils/pdfExport';

interface ResumeBuilderPageProps {
  onNavigate: (page: NavigationPage) => void;
  uploadedFile?: UploadedFileMeta | null;
  extractedText?: string;
  targetCompany?: string;
  targetRole?: string;
}

const DEFAULT_SAMPLE_RESUME: GeneratedResumeData = {
  id: 'sample-resume-fresher',
  title: 'Software Engineer Resume',
  targetRole: 'Software Engineer',
  targetCompany: 'Campus Placement Drive',
  summary: 'Motivated Computer Science & Engineering graduate with a strong foundation in data structures, algorithms, and full-stack software development. Proven track record of building performant web applications with React, TypeScript, and Node.js. Passionate about writing modular code, solving complex architectural challenges, and contributing to high-velocity engineering teams.',
  contact: {
    fullName: 'Aditya Sharma',
    email: 'aditya.sharma@example.edu',
    phone: '+91 98765 43210',
    location: 'Bengaluru, India',
    linkedin: 'linkedin.com/in/aditya-sharma-dev',
    github: 'github.com/aditya-sharma-tech',
    portfolio: 'adityasharma.dev'
  },
  education: [
    {
      id: 'edu-1',
      institution: 'National Institute of Technology Karnataka',
      degree: 'Bachelor of Technology',
      fieldOfStudy: 'Computer Science & Engineering',
      endYear: '2025',
      cgpaOrPercentage: '8.7 / 10.0 CGPA',
      location: 'Surathkal, India',
      highlights: [
        'Relevant Coursework: Data Structures, Advanced Algorithms, DBMS, Operating Systems, Computer Networks, System Design',
        "Academic Honor: Dean's Merit List (Top 10% in Department)"
      ]
    }
  ],
  skills: [
    {
      category: 'Programming Languages',
      skills: ['Python', 'Java', 'TypeScript', 'JavaScript (ES6+)', 'C++', 'SQL']
    },
    {
      category: 'Frameworks & Libraries',
      skills: ['React.js', 'Next.js', 'Node.js', 'Express.js', 'Tailwind CSS', 'Spring Boot Basics']
    },
    {
      category: 'Databases & Infrastructure',
      skills: ['PostgreSQL', 'MongoDB', 'Redis', 'Docker', 'AWS (S3, EC2)', 'Git / GitHub']
    },
    {
      category: 'Developer Concepts',
      skills: ['Data Structures & Algorithms', 'RESTful APIs', 'Microservices Architecture', 'CI/CD Pipelines', 'Agile / Scrum']
    }
  ],
  projects: [
    {
      id: 'proj-1',
      title: 'PlaceMentor AI — Campus Placement & Readiness Portal',
      technologies: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
      role: 'Full Stack Lead',
      githubUrl: 'github.com/aditya-sharma-tech/placementor-ai',
      bullets: [
        'Architected comprehensive placement preparation portal with automated resume gap auditing and structured 30-day milestone roadmap.',
        'Engineered responsive interface and REST endpoints handling 500+ simulated concurrent submissions with 99.8% uptime.',
        'Optimized database queries and indexing patterns, reducing average page load latency from 2.1s to 640ms.'
      ]
    },
    {
      id: 'proj-2',
      title: 'Distributed Real-time Collaborative Code Workspace',
      technologies: ['TypeScript', 'WebSocket', 'Node.js', 'Redis', 'Docker'],
      role: 'Backend & Systems Developer',
      githubUrl: 'github.com/aditya-sharma-tech/collab-code',
      bullets: [
        'Constructed low-latency synchronized coding environment using WebSockets and operational transformation conflict resolution.',
        'Integrated sandboxed execution runner executing code inside ephemeral Docker containers with strict memory and CPU throttling.',
        'Implemented Redis Pub/Sub backplane enabling horizontal scaling across multiple independent application instances.'
      ]
    }
  ],
  experience: [
    {
      id: 'exp-1',
      company: 'InnovateTech Labs',
      role: 'Software Engineering Intern',
      location: 'Bengaluru, India',
      startDate: 'May 2024',
      endDate: 'Jul 2024',
      isCurrent: false,
      bullets: [
        'Contributed to customer-facing dashboard migration to React and TypeScript, accelerating client rendering times by 28%.',
        'Built reusable form validation routines and REST API integration adapters handling 10,000+ daily telemetry events.',
        'Participated in code reviews and bi-weekly sprint planning adhering strictly to Agile engineering methodologies.'
      ]
    }
  ],
  certifications: [
    {
      id: 'cert-1',
      name: 'AWS Certified Cloud Practitioner (CLF-C02)',
      issuer: 'Amazon Web Services',
      date: '2024'
    },
    {
      id: 'cert-2',
      name: 'Meta Front-End Developer Professional Certificate',
      issuer: 'Coursera / Meta',
      date: '2024'
    }
  ],
  achievements: [
    {
      id: 'ach-1',
      title: 'Solved 450+ Data Structures & Algorithms Problems on LeetCode',
      description: 'Global Contest Rating: 1840 (Top 8% worldwide).',
      year: '2024'
    },
    {
      id: 'ach-2',
      title: 'Finalist — Smart India Hackathon (SIH)',
      description: 'Selected among top 20 teams out of 2,400+ nationwide collegiate submissions.',
      year: '2023'
    }
  ],
  lastModified: new Date().toISOString(),
  generatedWithAi: false
};

const DRAFT_STORAGE_KEY = 'placementor_resume_draft';

export const ResumeBuilderPage: React.FC<ResumeBuilderPageProps> = ({
  onNavigate,
  uploadedFile,
  extractedText = '',
  targetCompany = '',
  targetRole = ''
}) => {
  // Load draft from localStorage or fallback to sample
  const [resume, setResume] = useState<GeneratedResumeData>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to parse saved resume draft:', e);
    }
    return DEFAULT_SAMPLE_RESUME;
  });

  // Settings
  const [template, setTemplate] = useState<ResumeTemplateType>('modern');
  const [spacing, setSpacing] = useState<ResumeSpacingType>('standard');
  const [font, setFont] = useState<ResumeFontType>('sans');

  // UI State
  const [mobileView, setMobileView] = useState<'editor' | 'preview'>('editor');
  const [activeEditorSection, setActiveEditorSection] = useState<ResumeEditorTab>('profile');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPolishing, setIsPolishing] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // PDF Preview Modal State
  const [pdfPreviewModal, setPdfPreviewModal] = useState<{
    isOpen: boolean;
    url: string | null;
    filename: string;
    fileSizeBytes: number;
    revoke?: () => void;
  }>({
    isOpen: false,
    url: null,
    filename: '',
    fileSizeBytes: 0
  });

  // Auto-save draft
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(resume));
    } catch (e) {
      console.warn('LocalStorage save error:', e);
    }
  }, [resume]);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  };

  // Generation from Modal (Modes A, B, C)
  const handleGenerateResume = async (mode: 'details' | 'prompt' | 'improve', payload: any) => {
    setIsGenerating(true);
    setExportError(null);
    try {
      const response = await fetch('/api/generate-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode, payload })
      });

      const data = await response.json();
      if (data.success && data.resume) {
        setResume(data.resume);
        setIsModalOpen(false);
        showNotification(
          data.resume.generatedWithAi
            ? 'Resume generated successfully with AI!'
            : 'Resume draft prepared with ATS optimization!'
        );
      } else {
        throw new Error(data.error || 'Failed to generate resume.');
      }
    } catch (err: any) {
      console.error('Resume generation failed:', err);
      showNotification('Generation error: using standard ATS template structure.');
      setResume(DEFAULT_SAMPLE_RESUME);
      setIsModalOpen(false);
    } finally {
      setIsGenerating(false);
    }
  };

  // Single Section AI Polish
  const handlePolishSection = async (
    sectionType: 'summary' | 'project_bullets' | 'experience_bullets',
    content: any
  ) => {
    setIsPolishing(true);
    try {
      const response = await fetch('/api/enhance-resume-section', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sectionType,
          content,
          context: {
            targetRole: resume.targetRole,
            targetCompany: resume.targetCompany
          }
        })
      });

      const data = await response.json();
      if (data.success && data.enhancedContent) {
        if (sectionType === 'summary') {
          setResume((prev) => ({ ...prev, summary: data.enhancedContent }));
        }
        showNotification('Section enhanced with AI action verbs!');
      }
    } catch (err) {
      console.error('Section polish failed:', err);
      showNotification('Could not polish section right now.');
    } finally {
      setIsPolishing(false);
    }
  };

  // Genuine PDF Download handler
  const handleDownloadPdf = async () => {
    const candidateName = resume.contact?.fullName?.trim();
    if (!candidateName) {
      showNotification('Please enter a candidate full name before exporting.');
      setActiveEditorSection('profile');
      if (mobileView === 'preview') setMobileView('editor');
      return;
    }

    setIsExportingPdf(true);
    setExportError(null);
    showNotification('Generating vector A4 PDF...');

    try {
      const { filename, sizeBytes } = await downloadResumePdf(resume, template, spacing, font);
      const sizeKb = (sizeBytes / 1024).toFixed(1);
      showNotification(`Downloaded ${filename} successfully (${sizeKb} KB)! Check your browser downloads folder.`);
    } catch (err: any) {
      console.error('PDF export failed:', err);
      setExportError(err?.message || 'PDF export encountered an issue.');
      showNotification('Direct PDF export encountered an issue. You can try the Print / Save as PDF fallback.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  // Preview PDF handler
  const handlePreviewPdf = async () => {
    const candidateName = resume.contact?.fullName?.trim();
    if (!candidateName) {
      showNotification('Please enter a candidate full name before previewing.');
      setActiveEditorSection('profile');
      if (mobileView === 'preview') setMobileView('editor');
      return;
    }

    setIsExportingPdf(true);
    setExportError(null);

    try {
      const preview = await createResumePdfPreviewUrl(resume, template, spacing, font);
      setPdfPreviewModal({
        isOpen: true,
        url: preview.url,
        filename: preview.filename,
        fileSizeBytes: preview.blob.size,
        revoke: preview.revoke
      });
    } catch (err: any) {
      console.error('PDF preview failed:', err);
      showNotification('Could not generate PDF preview. Please try direct download.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  // Share Resume handler
  const handleSharePdf = async () => {
    const candidateName = resume.contact?.fullName?.trim();
    if (!candidateName) {
      showNotification('Please enter a candidate name before sharing.');
      return;
    }

    setIsExportingPdf(true);
    try {
      const shareResult = await shareResumePdf(resume, template, spacing, font);
      showNotification(shareResult.message);
    } catch (err: any) {
      console.error('Share error:', err);
      showNotification('Could not share resume. Try downloading directly.');
    } finally {
      setIsExportingPdf(false);
    }
  };

  // Print handler
  const handlePrintPdf = () => {
    window.print();
  };

  // Copy plain text handler
  const handleCopyText = () => {
    const text = `${resume.contact.fullName}
${resume.targetRole} | ${resume.contact.email} | ${resume.contact.phone} | ${resume.contact.location}
${resume.contact.linkedin ? `LinkedIn: ${resume.contact.linkedin}` : ''} ${resume.contact.github ? `GitHub: ${resume.contact.github}` : ''}

PROFESSIONAL SUMMARY
${resume.summary}

TECHNICAL SKILLS
${(resume.skills || []).map((s) => `${s.category}: ${s.skills.join(', ')}`).join('\n')}

PROJECTS
${(resume.projects || []).map((p) => `${p.title} (${(p.technologies || []).join(', ')})\n${(p.bullets || []).map((b) => `• ${b}`).join('\n')}`).join('\n\n')}

EDUCATION
${(resume.education || []).map((e) => `${e.degree} - ${e.institution} (${e.endYear}) ${e.cgpaOrPercentage ? `| ${e.cgpaOrPercentage}` : ''}`).join('\n')}

CERTIFICATIONS & ACHIEVEMENTS
${(resume.certifications || []).map((c) => `• ${c.name} (${c.issuer})`).join('\n')}
${(resume.achievements || []).map((a) => `• ${a.title}`).join('\n')}
`;
    navigator.clipboard.writeText(text);
    setCopiedNotice(true);
    setTimeout(() => setCopiedNotice(false), 2500);
  };

  // Reset to default sample
  const handleResetResume = () => {
    setResume(DEFAULT_SAMPLE_RESUME);
    setShowResetConfirm(false);
    showNotification('Loaded standard campus placement sample resume.');
  };

  return (
    <div id="resume-builder-page" className="space-y-6">
      
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl bg-slate-900 text-white border border-slate-700 shadow-2xl flex items-center space-x-2.5 animate-in fade-in slide-in-from-bottom-3 text-xs max-w-md">
          <Sparkles className="w-4 h-4 text-blue-400 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Confirmation Modal for Reset */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                Reset Resume Draft?
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                This will reset your current draft with the default placement sample. Any unsaved edits will be replaced.
              </p>
            </div>
            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Keep Current
              </button>
              <button
                type="button"
                onClick={handleResetResume}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-xs cursor-pointer"
              >
                Yes, Reset Draft
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header Banner & Main Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-1 print:hidden">
        <div>
          <div className="flex items-center space-x-2.5">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              AI Resume Builder
            </h2>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              Interactive & ATS Ready
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Click any field to edit directly in the preview or use the structured form editor. Export as vector PDF.
          </p>
        </div>

        {/* Top Control Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            id="btn-open-create-modal"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate with AI</span>
          </button>

          <button
            type="button"
            id="btn-download-resume"
            onClick={handleDownloadPdf}
            disabled={isExportingPdf || !resume.contact?.fullName?.trim()}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xs cursor-pointer"
            title="Download formatted resume as a valid vector PDF file"
          >
            {isExportingPdf ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Preparing PDF...</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </>
            )}
          </button>

          <button
            type="button"
            id="btn-preview-resume-pdf"
            onClick={handlePreviewPdf}
            disabled={isExportingPdf || !resume.contact?.fullName?.trim()}
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors shadow-xs cursor-pointer disabled:opacity-50"
            title="Open generated vector PDF in viewer"
          >
            <Eye className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span className="hidden sm:inline">Preview PDF</span>
          </button>

          <button
            type="button"
            id="btn-share-resume"
            onClick={handleSharePdf}
            disabled={isExportingPdf || !resume.contact?.fullName?.trim()}
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors shadow-xs cursor-pointer disabled:opacity-50"
            title="Share PDF file via device system dialog"
          >
            <Share2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span className="hidden sm:inline">Share</span>
          </button>

          <button
            type="button"
            id="btn-print-resume"
            onClick={handlePrintPdf}
            className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors shadow-xs cursor-pointer"
            title="Print resume or Save as PDF via browser print dialog"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Print</span>
          </button>

          <button
            type="button"
            onClick={handleCopyText}
            className="inline-flex items-center space-x-1 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            title="Copy plain text to clipboard"
          >
            {copiedNotice ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copiedNotice ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Reset to default sample resume"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Export Error Alert Banner */}
      {exportError && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/70 border border-rose-200 dark:border-rose-800 flex items-center justify-between text-xs text-rose-800 dark:text-rose-200 print:hidden">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{exportError}</span>
          </div>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center space-x-1 font-bold text-rose-700 hover:underline cursor-pointer ml-3 shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Download</span>
          </button>
        </div>
      )}

      {/* Formatting & Controls Bar */}
      <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shadow-xs print:hidden">
        
        {/* Template Selector */}
        <div className="flex items-center space-x-1.5">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mr-1">
            Template:
          </span>
          {(['modern', 'classic', 'minimal'] as ResumeTemplateType[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTemplate(t)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
                template === t
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Spacing & Typography Options */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mr-1">
              Spacing:
            </span>
            {(['compact', 'standard', 'relaxed'] as ResumeSpacingType[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpacing(s)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                  spacing === s
                    ? 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="hidden sm:flex items-center space-x-1">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mr-1">
              Font:
            </span>
            {(['sans', 'serif', 'mono'] as ResumeFontType[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFont(f)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold uppercase transition-colors cursor-pointer ${
                  font === f
                    ? 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile View Toggle */}
        <div className="lg:hidden flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setMobileView('editor')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              mobileView === 'editor'
                ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-xs'
                : 'text-slate-500'
            }`}
          >
            Form Editor
          </button>
          <button
            type="button"
            onClick={() => setMobileView('preview')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              mobileView === 'preview'
                ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-xs'
                : 'text-slate-500'
            }`}
          >
            Live Preview
          </button>
        </div>
      </div>

      {/* Main Workspace (Editor + Live Preview) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Form Editor (Visible always on desktop, toggleable on mobile) */}
        <div className={`lg:col-span-5 print:hidden ${mobileView === 'editor' ? 'block' : 'hidden lg:block'}`}>
          <div className="sticky top-20">
            <ResumeEditor
              resume={resume}
              onChange={setResume}
              onPolishSection={handlePolishSection}
              isPolishing={isPolishing}
              onDownloadPdf={handleDownloadPdf}
              onPrintPdf={handlePrintPdf}
              onPreviewPdf={handlePreviewPdf}
              onSharePdf={handleSharePdf}
              isExportingPdf={isExportingPdf}
              activeSection={activeEditorSection}
              onTabChange={setActiveEditorSection}
            />
          </div>
        </div>

        {/* Right Column: Live Resume Preview Paper (Visible always on desktop, toggleable on mobile) */}
        <div className={`lg:col-span-7 ${mobileView === 'preview' ? 'block' : 'hidden lg:block'}`}>
          <div className="bg-slate-200/60 dark:bg-slate-950/60 p-4 sm:p-6 rounded-3xl border border-slate-300/80 dark:border-slate-800 shadow-inner overflow-x-auto">
            
            {/* Paper Header Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-300 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 print:hidden">
              <div className="flex items-center space-x-2">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Interactive Page Preview
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-white dark:bg-slate-800 font-mono font-bold text-slate-700 dark:text-slate-300">
                  {template.toUpperCase()}
                </span>
                <span className="hidden sm:inline text-[11px] text-slate-400">
                  (Click any text to edit)
                </span>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  id="preview-btn-download-pdf"
                  onClick={handleDownloadPdf}
                  disabled={isExportingPdf || !resume.contact?.fullName?.trim()}
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold transition-colors cursor-pointer text-xs shadow-xs"
                  title="Download formatted resume as PDF file"
                >
                  {isExportingPdf ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Exporting...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PDF</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  id="preview-btn-inspect-pdf"
                  onClick={handlePreviewPdf}
                  disabled={isExportingPdf || !resume.contact?.fullName?.trim()}
                  className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 font-semibold transition-colors cursor-pointer text-xs"
                  title="Preview generated PDF in modal viewer"
                >
                  <Eye className="w-3.5 h-3.5 text-blue-600" />
                  <span className="hidden sm:inline">Preview</span>
                </button>

                <button
                  type="button"
                  id="preview-btn-share-pdf"
                  onClick={handleSharePdf}
                  disabled={isExportingPdf || !resume.contact?.fullName?.trim()}
                  className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 font-semibold transition-colors cursor-pointer text-xs"
                  title="Share PDF file"
                >
                  <Share2 className="w-3.5 h-3.5 text-indigo-600" />
                </button>

                <button
                  type="button"
                  id="preview-btn-print-pdf"
                  onClick={handlePrintPdf}
                  className="inline-flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 font-semibold transition-colors cursor-pointer text-xs"
                  title="Print resume or Save as PDF with browser print dialog"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Print</span>
                </button>
              </div>
            </div>

            {/* Render Resume Paper with Direct Inline Editing */}
            <ResumePreview
              resume={resume}
              template={template}
              spacing={spacing}
              font={font}
              onUpdateResume={setResume}
              onSelectSection={(section) => {
                setActiveEditorSection(section);
                if (mobileView === 'preview') {
                  setMobileView('editor');
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* AI Resume Creation Modal */}
      <ResumeCreationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onGenerate={handleGenerateResume}
        isLoading={isGenerating}
        uploadedFile={uploadedFile}
        extractedText={extractedText}
        defaultTargetRole={targetRole}
        defaultTargetCompany={targetCompany}
      />

      {/* In-App PDF Preview Modal */}
      <PdfPreviewModal
        isOpen={pdfPreviewModal.isOpen}
        onClose={() => {
          if (pdfPreviewModal.revoke) pdfPreviewModal.revoke();
          setPdfPreviewModal((prev) => ({ ...prev, isOpen: false, url: null }));
        }}
        pdfUrl={pdfPreviewModal.url}
        filename={pdfPreviewModal.filename}
        fileSizeBytes={pdfPreviewModal.fileSizeBytes}
        onDownload={handleDownloadPdf}
        onPrint={handlePrintPdf}
      />

    </div>
  );
};
