import React, { useState, useEffect } from 'react';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Github,
  Globe,
  Plus,
  Trash2,
  Sparkles,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  Briefcase,
  Code2,
  FolderGit2,
  Award,
  Trophy,
  Loader2,
  HelpCircle,
  Download,
  Printer,
  Eye,
  Share2,
  Layers,
  CheckCircle2
} from 'lucide-react';
import {
  GeneratedResumeData,
  ResumeProject,
  ResumeEducation,
  ResumeExperience,
  ResumeSkillCategory,
  ResumeCertification,
  ResumeAchievement
} from '../../types';

export type ResumeEditorTab = 'all' | 'profile' | 'skills' | 'projects' | 'experience' | 'education' | 'achievements';

interface ResumeEditorProps {
  resume: GeneratedResumeData;
  onChange: (updated: GeneratedResumeData) => void;
  onPolishSection: (sectionType: 'summary' | 'project_bullets' | 'experience_bullets', content: any) => Promise<void>;
  isPolishing?: boolean;
  onDownloadPdf?: () => void;
  onPrintPdf?: () => void;
  onPreviewPdf?: () => void;
  onSharePdf?: () => void;
  isExportingPdf?: boolean;
  activeSection?: ResumeEditorTab;
  onTabChange?: (tab: ResumeEditorTab) => void;
}

export const ResumeEditor: React.FC<ResumeEditorProps> = ({
  resume,
  onChange,
  onPolishSection,
  isPolishing = false,
  onDownloadPdf,
  onPrintPdf,
  onPreviewPdf,
  onSharePdf,
  isExportingPdf = false,
  activeSection = 'profile',
  onTabChange
}) => {
  const [activeTab, setActiveTab] = useState<ResumeEditorTab>(activeSection || 'profile');
  const [polishingSection, setPolishingSection] = useState<string | null>(null);

  useEffect(() => {
    if (activeSection) {
      setActiveTab(activeSection);
      // Smooth scroll if in 'all' view or section container exists
      const targetEl = document.getElementById(`editor-section-${activeSection}`);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }, [activeSection]);

  const handleSwitchTab = (tab: ResumeEditorTab) => {
    setActiveTab(tab);
    onTabChange?.(tab);
  };

  // Helper updater for top-level fields
  const updateField = (field: keyof GeneratedResumeData, value: any) => {
    onChange({
      ...resume,
      [field]: value,
      lastModified: new Date().toISOString()
    });
  };

  // Helper updater for contact fields
  const updateContact = (field: keyof typeof resume.contact, value: string) => {
    onChange({
      ...resume,
      contact: {
        ...resume.contact,
        [field]: value
      },
      lastModified: new Date().toISOString()
    });
  };

  // Summary AI Polish
  const handlePolishSummary = async () => {
    setPolishingSection('summary');
    try {
      await onPolishSection('summary', resume.summary);
    } finally {
      setPolishingSection(null);
    }
  };

  // Skills Handlers
  const handleAddSkillCategory = () => {
    const newCat: ResumeSkillCategory = {
      category: 'New Category',
      skills: ['Skill 1', 'Skill 2']
    };
    updateField('skills', [...(resume.skills || []), newCat]);
  };

  const handleUpdateCategoryTitle = (idx: number, title: string) => {
    const updated = [...(resume.skills || [])];
    updated[idx] = { ...updated[idx], category: title };
    updateField('skills', updated);
  };

  const handleUpdateCategorySkills = (idx: number, skillsStr: string) => {
    const updated = [...(resume.skills || [])];
    const skillList = skillsStr.split(',').map((s) => s.trim()).filter(Boolean);
    updated[idx] = { ...updated[idx], skills: skillList };
    updateField('skills', updated);
  };

  const handleRemoveSkillCategory = (idx: number) => {
    const updated = (resume.skills || []).filter((_, i) => i !== idx);
    updateField('skills', updated);
  };

  // Projects Handlers
  const handleAddProject = () => {
    const newProject: ResumeProject = {
      id: `proj-${Date.now()}`,
      title: 'New Technical Project',
      technologies: ['React', 'TypeScript', 'Node.js'],
      role: 'Full Stack Developer',
      bullets: [
        'Architected core system features with optimized responsiveness and clean component design.',
        'Engineered backend endpoints and database schemas with strong validation routines.'
      ]
    };
    updateField('projects', [...(resume.projects || []), newProject]);
  };

  const handleUpdateProject = (idx: number, field: keyof ResumeProject, value: any) => {
    const updated = [...(resume.projects || [])];
    updated[idx] = { ...updated[idx], [field]: value };
    updateField('projects', updated);
  };

  const handleRemoveProject = (idx: number) => {
    const updated = (resume.projects || []).filter((_, i) => i !== idx);
    updateField('projects', updated);
  };

  const handlePolishProjectBullets = async (idx: number) => {
    const proj = resume.projects[idx];
    setPolishingSection(`proj-${idx}`);
    try {
      await onPolishSection('project_bullets', {
        title: proj.title,
        bullets: proj.bullets
      });
    } finally {
      setPolishingSection(null);
    }
  };

  // Experience Handlers
  const handleAddExperience = () => {
    const newExp: ResumeExperience = {
      id: `exp-${Date.now()}`,
      company: 'Company / Organization',
      role: 'Software Engineering Intern',
      location: 'Remote',
      startDate: 'Jun 2024',
      endDate: 'Aug 2024',
      bullets: [
        'Collaborated with development team on agile sprint deliverables and feature enhancements.',
        'Wrote maintainable code and automated unit tests with high test coverage.'
      ]
    };
    updateField('experience', [...(resume.experience || []), newExp]);
  };

  const handleUpdateExperience = (idx: number, field: keyof ResumeExperience, value: any) => {
    const updated = [...(resume.experience || [])];
    updated[idx] = { ...updated[idx], [field]: value };
    updateField('experience', updated);
  };

  const handleRemoveExperience = (idx: number) => {
    const updated = (resume.experience || []).filter((_, i) => i !== idx);
    updateField('experience', updated);
  };

  // Education Handlers
  const handleAddEducation = () => {
    const newEdu: ResumeEducation = {
      id: `edu-${Date.now()}`,
      institution: 'University / College Name',
      degree: 'Bachelor of Technology',
      fieldOfStudy: 'Computer Science & Engineering',
      endYear: '2025',
      cgpaOrPercentage: '8.5 CGPA'
    };
    updateField('education', [...(resume.education || []), newEdu]);
  };

  const handleUpdateEducation = (idx: number, field: keyof ResumeEducation, value: any) => {
    const updated = [...(resume.education || [])];
    updated[idx] = { ...updated[idx], [field]: value };
    updateField('education', updated);
  };

  const handleRemoveEducation = (idx: number) => {
    const updated = (resume.education || []).filter((_, i) => i !== idx);
    updateField('education', updated);
  };

  // Certifications & Achievements Handlers
  const handleAddCertification = () => {
    const newCert: ResumeCertification = {
      id: `cert-${Date.now()}`,
      name: 'New Certification Title',
      issuer: 'Issuing Organization',
      date: '2024'
    };
    updateField('certifications', [...(resume.certifications || []), newCert]);
  };

  const handleAddAchievement = () => {
    const newAch: ResumeAchievement = {
      id: `ach-${Date.now()}`,
      title: 'Technical Honor or Contest Achievement',
      description: 'Brief description of outcome or rank'
    };
    updateField('achievements', [...(resume.achievements || []), newAch]);
  };

  // ==========================================
  // SECTION RENDERERS
  // ==========================================

  // 1. Profile Section
  const renderProfileSection = () => (
    <div id="editor-section-profile" className="space-y-4">
      <div className="flex items-center justify-between pb-1 border-b border-slate-100 dark:border-slate-800">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center space-x-1.5">
          <User className="w-3.5 h-3.5 text-blue-600" />
          <span>Profile & Target Role</span>
        </h4>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="input-targetRole" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Target Job Role *
          </label>
          <input
            id="input-targetRole"
            type="text"
            value={resume.targetRole || ''}
            onChange={(e) => updateField('targetRole', e.target.value)}
            placeholder="e.g. Software Engineer / Full Stack Developer"
            className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label htmlFor="input-targetCompany" className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Target Company (Optional)
          </label>
          <input
            id="input-targetCompany"
            type="text"
            value={resume.targetCompany || ''}
            onChange={(e) => updateField('targetCompany', e.target.value)}
            placeholder="e.g. Google, Microsoft, Campus Drive"
            className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
        <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2.5">
          Contact Details
        </h5>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="input-fullName" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Full Name *
            </label>
            <input
              id="input-fullName"
              type="text"
              value={resume.contact?.fullName || ''}
              onChange={(e) => updateContact('fullName', e.target.value)}
              placeholder="Your Full Name"
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 font-semibold"
            />
          </div>

          <div>
            <label htmlFor="input-email" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Email Address *
            </label>
            <input
              id="input-email"
              type="email"
              value={resume.contact?.email || ''}
              onChange={(e) => updateContact('email', e.target.value)}
              placeholder="your.email@example.com"
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="input-phone" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Phone Number *
            </label>
            <input
              id="input-phone"
              type="tel"
              value={resume.contact?.phone || ''}
              onChange={(e) => updateContact('phone', e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="input-location" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              City, Country *
            </label>
            <input
              id="input-location"
              type="text"
              value={resume.contact?.location || ''}
              onChange={(e) => updateContact('location', e.target.value)}
              placeholder="e.g. Bengaluru, India"
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="input-linkedin" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              LinkedIn Profile
            </label>
            <input
              id="input-linkedin"
              type="text"
              value={resume.contact?.linkedin || ''}
              onChange={(e) => updateContact('linkedin', e.target.value)}
              placeholder="linkedin.com/in/username"
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="input-github" className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
              GitHub Profile
            </label>
            <input
              id="input-github"
              type="text"
              value={resume.contact?.github || ''}
              onChange={(e) => updateContact('github', e.target.value)}
              placeholder="github.com/username"
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <label htmlFor="input-summary" className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
            Professional Summary
          </label>
          <button
            type="button"
            onClick={handlePolishSummary}
            disabled={polishingSection === 'summary' || isPolishing}
            className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {polishingSection === 'summary' ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Sparkles className="w-3 h-3 text-blue-600 dark:text-blue-400" />
            )}
            <span>AI Polish Summary</span>
          </button>
        </div>

        <textarea
          id="input-summary"
          rows={4}
          value={resume.summary || ''}
          onChange={(e) => updateField('summary', e.target.value)}
          placeholder="Write a concise 3-4 sentence professional summary highlighting technical skills and career goals..."
          className="w-full p-3 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white leading-relaxed focus:ring-2 focus:ring-blue-500"
        />
      </div>
    </div>
  );

  // 2. Skills Section
  const renderSkillsSection = () => (
    <div id="editor-section-skills" className="space-y-4">
      <div className="flex items-center justify-between pb-1 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center space-x-1.5">
            <Code2 className="w-3.5 h-3.5 text-blue-600" />
            <span>Technical Skills</span>
          </h4>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Categorized skills optimized for ATS keyword parsing.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddSkillCategory}
          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Category</span>
        </button>
      </div>

      <div className="space-y-3">
        {(resume.skills || []).map((cat, idx) => (
          <div
            key={idx}
            className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                value={cat.category}
                onChange={(e) => handleUpdateCategoryTitle(idx, e.target.value)}
                placeholder="Category (e.g. Languages, Frameworks, Tools)"
                className="px-2.5 py-1 text-xs font-bold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white w-full max-w-xs focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={() => handleRemoveSkillCategory(idx)}
                className="p-1 rounded text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                title="Remove Category"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <div>
              <label className="block text-[10.5px] text-slate-500 dark:text-slate-400 mb-1">
                Comma-separated skills:
              </label>
              <input
                type="text"
                value={Array.isArray(cat.skills) ? cat.skills.join(', ') : ''}
                onChange={(e) => handleUpdateCategorySkills(idx, e.target.value)}
                placeholder="Python, Java, TypeScript, SQL..."
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // 3. Projects Section
  const renderProjectsSection = () => (
    <div id="editor-section-projects" className="space-y-4">
      <div className="flex items-center justify-between pb-1 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center space-x-1.5">
            <FolderGit2 className="w-3.5 h-3.5 text-blue-600" />
            <span>Key Technical Projects</span>
          </h4>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Crucial for campus freshers. Focus on technical stacks and measurable outcomes.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddProject}
          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Project</span>
        </button>
      </div>

      <div className="space-y-4">
        {(resume.projects || []).map((proj, idx) => (
          <div
            key={proj.id || idx}
            className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                value={proj.title}
                onChange={(e) => handleUpdateProject(idx, 'title', e.target.value)}
                placeholder="Project Title"
                className="px-3 py-1.5 text-xs font-bold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white flex-1 focus:ring-2 focus:ring-blue-500"
              />
              <div className="flex items-center space-x-1.5">
                <button
                  type="button"
                  onClick={() => handlePolishProjectBullets(idx)}
                  disabled={polishingSection === `proj-${idx}` || isPolishing}
                  className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 disabled:opacity-50 transition-colors cursor-pointer"
                  title="AI Polish bullet points"
                >
                  {polishingSection === `proj-${idx}` ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Sparkles className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                  )}
                  <span>AI Polish</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveProject(idx)}
                  className="p-1 rounded text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                  title="Remove Project"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10.5px] text-slate-500 dark:text-slate-400 mb-0.5">
                  Technologies (comma separated):
                </label>
                <input
                  type="text"
                  value={Array.isArray(proj.technologies) ? proj.technologies.join(', ') : ''}
                  onChange={(e) =>
                    handleUpdateProject(
                      idx,
                      'technologies',
                      e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                    )
                  }
                  placeholder="React, TypeScript, Docker..."
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[10.5px] text-slate-500 dark:text-slate-400 mb-0.5">
                  GitHub / Demo Link:
                </label>
                <input
                  type="text"
                  value={proj.githubUrl || proj.liveUrl || ''}
                  onChange={(e) => handleUpdateProject(idx, 'githubUrl', e.target.value)}
                  placeholder="github.com/user/project"
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10.5px] text-slate-500 dark:text-slate-400 mb-1">
                Bullet points (one per line, starting with strong active verbs):
              </label>
              <textarea
                rows={3}
                value={Array.isArray(proj.bullets) ? proj.bullets.join('\n') : ''}
                onChange={(e) => handleUpdateProject(idx, 'bullets', e.target.value.split('\n').filter(Boolean))}
                placeholder="• Architected full-stack web application...\n• Implemented optimized queries reducing latency by 35%..."
                className="w-full p-2.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono leading-relaxed"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // 4. Experience Section
  const renderExperienceSection = () => (
    <div id="editor-section-experience" className="space-y-4">
      <div className="flex items-center justify-between pb-1 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center space-x-1.5">
            <Briefcase className="w-3.5 h-3.5 text-blue-600" />
            <span>Internships & Work Experience</span>
          </h4>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Optional for freshers. Leave empty if you have no corporate experience yet.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddExperience}
          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Position</span>
        </button>
      </div>

      {(!resume.experience || resume.experience.length === 0) ? (
        <div className="p-6 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            No work experience entries yet.
          </p>
          <p className="text-[11px] text-slate-400 dark:text-slate-500">
            Freshers can highlight coursework and projects. Click "Add Position" if you completed an internship.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {resume.experience.map((exp, idx) => (
            <div
              key={exp.id || idx}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
                  <input
                    type="text"
                    value={exp.role}
                    onChange={(e) => handleUpdateExperience(idx, 'role', e.target.value)}
                    placeholder="Job Title / Role"
                    className="px-3 py-1.5 text-xs font-bold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={exp.company}
                    onChange={(e) => handleUpdateExperience(idx, 'company', e.target.value)}
                    placeholder="Company Name"
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveExperience(idx)}
                  className="p-1 rounded text-slate-400 hover:text-rose-600 transition-colors"
                  title="Remove Experience"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10.5px] text-slate-500 dark:text-slate-400 mb-0.5">Start Date:</label>
                  <input
                    type="text"
                    value={exp.startDate || ''}
                    onChange={(e) => handleUpdateExperience(idx, 'startDate', e.target.value)}
                    placeholder="e.g. Jun 2024"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] text-slate-500 dark:text-slate-400 mb-0.5">End Date:</label>
                  <input
                    type="text"
                    value={exp.endDate || ''}
                    onChange={(e) => handleUpdateExperience(idx, 'endDate', e.target.value)}
                    placeholder="e.g. Aug 2024 (or Present)"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10.5px] text-slate-500 dark:text-slate-400 mb-1">
                  Bullet points (one per line):
                </label>
                <textarea
                  rows={2}
                  value={Array.isArray(exp.bullets) ? exp.bullets.join('\n') : ''}
                  onChange={(e) => handleUpdateExperience(idx, 'bullets', e.target.value.split('\n').filter(Boolean))}
                  placeholder="• Contributed to core feature developments..."
                  className="w-full p-2.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // 5. Education Section
  const renderEducationSection = () => (
    <div id="editor-section-education" className="space-y-4">
      <div className="flex items-center justify-between pb-1 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center space-x-1.5">
            <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
            <span>Education & Academic Credentials</span>
          </h4>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            List your college degree, graduation year, and CGPA.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddEducation}
          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Education</span>
        </button>
      </div>

      <div className="space-y-3.5">
        {(resume.education || []).map((edu, idx) => (
          <div
            key={edu.id || idx}
            className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                value={edu.institution}
                onChange={(e) => handleUpdateEducation(idx, 'institution', e.target.value)}
                placeholder="University / Institute Name"
                className="px-3 py-1.5 text-xs font-bold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white flex-1"
              />
              <button
                type="button"
                onClick={() => handleRemoveEducation(idx)}
                className="p-1 rounded text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                title="Remove Education"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[10.5px] text-slate-500 dark:text-slate-400 mb-0.5">Degree:</label>
                <input
                  type="text"
                  value={edu.degree}
                  onChange={(e) => handleUpdateEducation(idx, 'degree', e.target.value)}
                  placeholder="e.g. B.Tech"
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[10.5px] text-slate-500 dark:text-slate-400 mb-0.5">Branch / Field:</label>
                <input
                  type="text"
                  value={edu.fieldOfStudy || ''}
                  onChange={(e) => handleUpdateEducation(idx, 'fieldOfStudy', e.target.value)}
                  placeholder="e.g. Computer Science"
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[10.5px] text-slate-500 dark:text-slate-400 mb-0.5">Year of Completion:</label>
                <input
                  type="text"
                  value={edu.endYear}
                  onChange={(e) => handleUpdateEducation(idx, 'endYear', e.target.value)}
                  placeholder="e.g. 2025"
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10.5px] text-slate-500 dark:text-slate-400 mb-0.5">CGPA or Percentage:</label>
              <input
                type="text"
                value={edu.cgpaOrPercentage || ''}
                onChange={(e) => handleUpdateEducation(idx, 'cgpaOrPercentage', e.target.value)}
                placeholder="e.g. 8.6 / 10.0 CGPA or 85%"
                className="w-full max-w-xs px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // 6. Achievements & Certs Section
  const renderAchievementsSection = () => (
    <div id="editor-section-achievements" className="space-y-6">
      {/* Certifications */}
      <div className="space-y-3">
        <div className="flex items-center justify-between pb-1 border-b border-slate-100 dark:border-slate-800">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center space-x-1.5">
            <Award className="w-3.5 h-3.5 text-blue-600" />
            <span>Certifications</span>
          </h4>
          <button
            type="button"
            onClick={handleAddCertification}
            className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Cert</span>
          </button>
        </div>

        {(resume.certifications || []).map((c, idx) => (
          <div key={idx} className="flex items-center space-x-2">
            <input
              type="text"
              value={c.name}
              onChange={(e) => {
                const updated = [...(resume.certifications || [])];
                updated[idx] = { ...updated[idx], name: e.target.value };
                updateField('certifications', updated);
              }}
              placeholder="Certification Title"
              className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={c.issuer}
              onChange={(e) => {
                const updated = [...(resume.certifications || [])];
                updated[idx] = { ...updated[idx], issuer: e.target.value };
                updateField('certifications', updated);
              }}
              placeholder="Issuer (e.g. AWS, Meta)"
              className="w-32 px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
            <button
              type="button"
              onClick={() => {
                const updated = (resume.certifications || []).filter((_, i) => i !== idx);
                updateField('certifications', updated);
              }}
              className="p-1 rounded text-slate-400 hover:text-rose-600 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Achievements */}
      <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center space-x-1.5">
            <Trophy className="w-3.5 h-3.5 text-blue-600" />
            <span>Key Achievements & Honors</span>
          </h4>
          <button
            type="button"
            onClick={handleAddAchievement}
            className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Honor</span>
          </button>
        </div>

        {(resume.achievements || []).map((a, idx) => (
          <div key={idx} className="flex items-center space-x-2">
            <input
              type="text"
              value={a.title}
              onChange={(e) => {
                const updated = [...(resume.achievements || [])];
                updated[idx] = { ...updated[idx], title: e.target.value };
                updateField('achievements', updated);
              }}
              placeholder="Achievement (e.g. Solved 300+ LeetCode DSA questions)"
              className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
            <button
              type="button"
              onClick={() => {
                const updated = (resume.achievements || []).filter((_, i) => i !== idx);
                updateField('achievements', updated);
              }}
              className="p-1 rounded text-slate-400 hover:text-rose-600 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      {/* Editor Header Navigation Tabs */}
      <div className="flex items-center overflow-x-auto border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 px-2 pt-2 scrollbar-none">
        
        <button
          type="button"
          onClick={() => handleSwitchTab('all')}
          className={`flex items-center space-x-1.5 px-3 py-2 rounded-t-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'all'
              ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 border-t-2 border-blue-600 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
          title="View and edit all sections on a single continuous page"
        >
          <Layers className="w-3.5 h-3.5" />
          <span>All Sections</span>
        </button>

        <button
          type="button"
          onClick={() => handleSwitchTab('profile')}
          className={`flex items-center space-x-1.5 px-3 py-2 rounded-t-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'profile'
              ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 border-t-2 border-blue-600 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>Profile</span>
        </button>

        <button
          type="button"
          onClick={() => handleSwitchTab('skills')}
          className={`flex items-center space-x-1.5 px-3 py-2 rounded-t-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'skills'
              ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 border-t-2 border-blue-600 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Skills ({resume.skills?.length || 0})</span>
        </button>

        <button
          type="button"
          onClick={() => handleSwitchTab('projects')}
          className={`flex items-center space-x-1.5 px-3 py-2 rounded-t-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'projects'
              ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 border-t-2 border-blue-600 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <FolderGit2 className="w-3.5 h-3.5" />
          <span>Projects ({resume.projects?.length || 0})</span>
        </button>

        <button
          type="button"
          onClick={() => handleSwitchTab('experience')}
          className={`flex items-center space-x-1.5 px-3 py-2 rounded-t-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'experience'
              ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 border-t-2 border-blue-600 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Briefcase className="w-3.5 h-3.5" />
          <span>Exp ({resume.experience?.length || 0})</span>
        </button>

        <button
          type="button"
          onClick={() => handleSwitchTab('education')}
          className={`flex items-center space-x-1.5 px-3 py-2 rounded-t-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'education'
              ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 border-t-2 border-blue-600 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5" />
          <span>Edu ({resume.education?.length || 0})</span>
        </button>

        <button
          type="button"
          onClick={() => handleSwitchTab('achievements')}
          className={`flex items-center space-x-1.5 px-3 py-2 rounded-t-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'achievements'
              ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 border-t-2 border-blue-600 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Trophy className="w-3.5 h-3.5" />
          <span>Certs</span>
        </button>
      </div>

      {/* Editor Content Area */}
      <div className="p-5 sm:p-6 space-y-6 overflow-y-auto max-h-[700px] scrollbar-thin">
        {activeTab === 'all' ? (
          <div className="space-y-8 divide-y divide-slate-100 dark:divide-slate-800">
            <div>{renderProfileSection()}</div>
            <div className="pt-6">{renderSkillsSection()}</div>
            <div className="pt-6">{renderProjectsSection()}</div>
            <div className="pt-6">{renderExperienceSection()}</div>
            <div className="pt-6">{renderEducationSection()}</div>
            <div className="pt-6">{renderAchievementsSection()}</div>
          </div>
        ) : (
          <>
            {activeTab === 'profile' && renderProfileSection()}
            {activeTab === 'skills' && renderSkillsSection()}
            {activeTab === 'projects' && renderProjectsSection()}
            {activeTab === 'experience' && renderExperienceSection()}
            {activeTab === 'education' && renderEducationSection()}
            {activeTab === 'achievements' && renderAchievementsSection()}
          </>
        )}
      </div>

      {/* Editor Footer / Export Controls */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Export & Output Ready
            </span>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
            {resume.contact?.fullName ? resume.contact.fullName.trim() : 'Draft'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {onDownloadPdf && (
            <button
              type="button"
              id="editor-btn-download-pdf"
              onClick={onDownloadPdf}
              disabled={isExportingPdf || !resume.contact?.fullName?.trim()}
              className="inline-flex items-center justify-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              title="Download formatted PDF file directly"
            >
              {isExportingPdf ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Preparing...</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </>
              )}
            </button>
          )}

          {onPreviewPdf && (
            <button
              type="button"
              id="editor-btn-preview-pdf"
              onClick={onPreviewPdf}
              disabled={isExportingPdf || !resume.contact?.fullName?.trim()}
              className="inline-flex items-center justify-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors shadow-xs cursor-pointer disabled:opacity-50"
              title="Inspect generated vector PDF in viewer"
            >
              <Eye className="w-3.5 h-3.5 text-blue-600" />
              <span>Preview PDF</span>
            </button>
          )}

          {onSharePdf && (
            <button
              type="button"
              id="editor-btn-share-pdf"
              onClick={onSharePdf}
              disabled={isExportingPdf || !resume.contact?.fullName?.trim()}
              className="inline-flex items-center justify-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors shadow-xs cursor-pointer disabled:opacity-50"
              title="Share PDF via device system share"
            >
              <Share2 className="w-3.5 h-3.5 text-indigo-600" />
              <span>Share</span>
            </button>
          )}

          {onPrintPdf && (
            <button
              type="button"
              id="editor-btn-print-pdf"
              onClick={onPrintPdf}
              className="inline-flex items-center justify-center space-x-1 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors shadow-xs cursor-pointer"
              title="Open browser print / Save as PDF dialog"
            >
              <Printer className="w-3.5 h-3.5 text-slate-500" />
              <span>Print</span>
            </button>
          )}
        </div>

        <p className="text-[10.5px] text-slate-400 dark:text-slate-500 flex items-center justify-between pt-1">
          <span>• Vector A4 formatting</span>
          <span>• 100% Selectable text</span>
          <span>• Zero score badges</span>
        </p>
      </div>
    </div>
  );
};
