import React, { useState, useEffect, useRef } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Github,
  Globe,
  Award,
  BookOpen,
  Briefcase,
  Code,
  Sparkles,
  Edit2
} from 'lucide-react';
import {
  GeneratedResumeData,
  ResumeTemplateType,
  ResumeSpacingType,
  ResumeFontType
} from '../../types';

interface ResumePreviewProps {
  resume: GeneratedResumeData;
  template: ResumeTemplateType;
  spacing: ResumeSpacingType;
  font: ResumeFontType;
  className?: string;
  id?: string;
  onUpdateResume?: (updated: GeneratedResumeData) => void;
  onSelectSection?: (section: 'profile' | 'skills' | 'projects' | 'experience' | 'education' | 'achievements', field?: string) => void;
}

interface InlineEditProps {
  value: string;
  onSave?: (val: string) => void;
  onSelect?: () => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div';
  multiline?: boolean;
}

const InlineEdit: React.FC<InlineEditProps> = ({
  value,
  onSave,
  onSelect,
  placeholder = 'Click to edit...',
  className = '',
  inputClassName = '',
  as: Component = 'span',
  multiline = false
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [currentVal, setCurrentVal] = useState(value || '');
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setCurrentVal(value || '');
  }, [value]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleCommit = () => {
    setIsEditing(false);
    const trimmed = currentVal.trim();
    if (onSave && trimmed !== (value || '').trim()) {
      onSave(trimmed);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setCurrentVal(value || '');
      setIsEditing(false);
    } else if (e.key === 'Enter' && !multiline) {
      e.preventDefault();
      handleCommit();
    }
  };

  if (isEditing && onSave) {
    if (multiline) {
      return (
        <textarea
          ref={inputRef as any}
          value={currentVal}
          onChange={(e) => setCurrentVal(e.target.value)}
          onBlur={handleCommit}
          onKeyDown={handleKeyDown}
          rows={3}
          className={`w-full p-2 border-2 border-blue-500 rounded-lg bg-blue-50/70 text-slate-900 focus:outline-none text-xs leading-relaxed ${inputClassName}`}
        />
      );
    }

    return (
      <input
        ref={inputRef as any}
        type="text"
        value={currentVal}
        onChange={(e) => setCurrentVal(e.target.value)}
        onBlur={handleCommit}
        onKeyDown={handleKeyDown}
        className={`px-1.5 py-0.5 border-2 border-blue-500 rounded bg-blue-50/70 text-slate-900 focus:outline-none text-inherit font-inherit ${inputClassName}`}
      />
    );
  }

  return (
    <Component
      onClick={() => {
        if (onSelect) onSelect();
        if (onSave) setIsEditing(true);
      }}
      title="Click to edit or jump to form field"
      className={`group/inline relative cursor-text rounded transition-all hover:bg-blue-500/10 hover:ring-1 hover:ring-blue-400/80 px-1 -mx-1 inline-block ${className}`}
    >
      <span>{value || <span className="text-slate-400 italic opacity-60 font-normal">{placeholder}</span>}</span>
      <span className="hidden group-hover/inline:inline-block ml-1 opacity-50 text-[10px] select-none print:hidden">
        <Edit2 className="w-2.5 h-2.5 inline" />
      </span>
    </Component>
  );
};

export const ResumePreview: React.FC<ResumePreviewProps> = ({
  resume,
  template,
  spacing,
  font,
  className = '',
  id = 'printable-resume',
  onUpdateResume,
  onSelectSection
}) => {
  const {
    contact,
    summary,
    education = [],
    skills = [],
    projects = [],
    experience = [],
    certifications = [],
    achievements = []
  } = resume;

  // Helper updater for contact
  const updateContact = (field: keyof typeof resume.contact, value: string) => {
    if (!onUpdateResume) return;
    onUpdateResume({
      ...resume,
      contact: {
        ...resume.contact,
        [field]: value
      },
      lastModified: new Date().toISOString()
    });
  };

  // Helper updater for top-level string
  const updateTopLevel = (field: keyof GeneratedResumeData, value: any) => {
    if (!onUpdateResume) return;
    onUpdateResume({
      ...resume,
      [field]: value,
      lastModified: new Date().toISOString()
    });
  };

  // Spacing styling classes
  const spacingStyles = {
    compact: {
      sectionGap: 'mb-3',
      headerGap: 'mb-1.5',
      itemGap: 'space-y-1.5',
      bulletGap: 'space-y-0.5',
      padding: 'p-6 sm:p-8',
      textSize: 'text-[12px]',
      bulletText: 'text-[11.5px]',
      headingSize: 'text-xs',
    },
    standard: {
      sectionGap: 'mb-4',
      headerGap: 'mb-2',
      itemGap: 'space-y-2.5',
      bulletGap: 'space-y-1',
      padding: 'p-8 sm:p-10',
      textSize: 'text-[13px]',
      bulletText: 'text-[12px]',
      headingSize: 'text-sm',
    },
    relaxed: {
      sectionGap: 'mb-5',
      headerGap: 'mb-3',
      itemGap: 'space-y-3.5',
      bulletGap: 'space-y-1.5',
      padding: 'p-9 sm:p-12',
      textSize: 'text-sm',
      bulletText: 'text-[13px]',
      headingSize: 'text-base',
    },
  }[spacing] || {
    sectionGap: 'mb-4',
    headerGap: 'mb-2',
    itemGap: 'space-y-2.5',
    bulletGap: 'space-y-1',
    padding: 'p-8 sm:p-10',
    textSize: 'text-[13px]',
    bulletText: 'text-[12px]',
    headingSize: 'text-sm',
  };

  // Font family styles
  const fontClass = {
    sans: 'font-sans',
    serif: 'font-serif',
    mono: 'font-mono',
  }[font] || 'font-sans';

  // ==========================================
  // TEMPLATE 1: MODERN (Navy Accent Banner, Clean Grid, Selectable Vector Layout)
  // ==========================================
  if (template === 'modern') {
    return (
      <div
        id={id}
        className={`bg-white text-slate-800 shadow-lg rounded-xl print:shadow-none print:rounded-none transition-all mx-auto w-full max-w-[850px] min-h-[1100px] border border-slate-200 print:border-none ${fontClass} ${className}`}
        style={{ boxSizing: 'border-box' }}
      >
        {/* Modern Accent Header */}
        <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white p-6 sm:p-8 rounded-t-xl print:rounded-none">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <InlineEdit
                as="h1"
                value={contact.fullName || ''}
                placeholder="Candidate Full Name"
                onSave={(val) => updateContact('fullName', val)}
                onSelect={() => onSelectSection?.('profile', 'fullName')}
                className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white uppercase"
              />

              <div className="text-sm sm:text-base font-semibold text-blue-200 mt-1 flex flex-wrap items-center gap-1.5">
                <InlineEdit
                  as="span"
                  value={resume.targetRole || ''}
                  placeholder="Target Job Role"
                  onSave={(val) => updateTopLevel('targetRole', val)}
                  onSelect={() => onSelectSection?.('profile', 'targetRole')}
                />
                {resume.targetCompany && (
                  <>
                    <span>•</span>
                    <InlineEdit
                      as="span"
                      value={resume.targetCompany}
                      placeholder="Target Company"
                      onSave={(val) => updateTopLevel('targetCompany', val)}
                      onSelect={() => onSelectSection?.('profile', 'targetCompany')}
                    />
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Contact Details Grid */}
          <div className="mt-4 pt-3 border-t border-blue-700/60 flex flex-wrap gap-x-5 gap-y-2 text-xs text-blue-100">
            <span className="flex items-center space-x-1.5">
              <Mail className="w-3.5 h-3.5 opacity-80 shrink-0" />
              <InlineEdit
                value={contact.email || ''}
                placeholder="email@example.com"
                onSave={(val) => updateContact('email', val)}
                onSelect={() => onSelectSection?.('profile', 'email')}
              />
            </span>

            <span className="flex items-center space-x-1.5">
              <Phone className="w-3.5 h-3.5 opacity-80 shrink-0" />
              <InlineEdit
                value={contact.phone || ''}
                placeholder="+91 98765 43210"
                onSave={(val) => updateContact('phone', val)}
                onSelect={() => onSelectSection?.('profile', 'phone')}
              />
            </span>

            <span className="flex items-center space-x-1.5">
              <MapPin className="w-3.5 h-3.5 opacity-80 shrink-0" />
              <InlineEdit
                value={contact.location || ''}
                placeholder="City, Country"
                onSave={(val) => updateContact('location', val)}
                onSelect={() => onSelectSection?.('profile', 'location')}
              />
            </span>

            {contact.linkedin && (
              <span className="flex items-center space-x-1.5">
                <Linkedin className="w-3.5 h-3.5 opacity-80 shrink-0" />
                <InlineEdit
                  value={contact.linkedin.replace(/^https?:\/\/(www\.)?/, '')}
                  placeholder="linkedin.com/in/username"
                  onSave={(val) => updateContact('linkedin', val)}
                  onSelect={() => onSelectSection?.('profile', 'linkedin')}
                />
              </span>
            )}

            {contact.github && (
              <span className="flex items-center space-x-1.5">
                <Github className="w-3.5 h-3.5 opacity-80 shrink-0" />
                <InlineEdit
                  value={contact.github.replace(/^https?:\/\/(www\.)?/, '')}
                  placeholder="github.com/username"
                  onSave={(val) => updateContact('github', val)}
                  onSelect={() => onSelectSection?.('profile', 'github')}
                />
              </span>
            )}

            {contact.portfolio && (
              <span className="flex items-center space-x-1.5">
                <Globe className="w-3.5 h-3.5 opacity-80 shrink-0" />
                <InlineEdit
                  value={contact.portfolio.replace(/^https?:\/\/(www\.)?/, '')}
                  placeholder="portfolio.dev"
                  onSave={(val) => updateContact('portfolio', val)}
                  onSelect={() => onSelectSection?.('profile', 'portfolio')}
                />
              </span>
            )}
          </div>
        </div>

        {/* Modern Body */}
        <div className={spacingStyles.padding}>
          {/* Summary */}
          {summary && (
            <div className={spacingStyles.sectionGap}>
              <h2 className={`font-bold uppercase tracking-wider text-blue-900 border-b-2 border-blue-600 pb-1 ${spacingStyles.headingSize} ${spacingStyles.headerGap}`}>
                Professional Summary
              </h2>
              <InlineEdit
                as="p"
                multiline
                value={summary}
                placeholder="Write a concise professional summary..."
                onSave={(val) => updateTopLevel('summary', val)}
                onSelect={() => onSelectSection?.('profile', 'summary')}
                className={`text-slate-700 leading-relaxed ${spacingStyles.textSize}`}
              />
            </div>
          )}

          {/* Technical Skills */}
          {skills.length > 0 && (
            <div className={spacingStyles.sectionGap}>
              <h2 className={`font-bold uppercase tracking-wider text-blue-900 border-b-2 border-blue-600 pb-1 ${spacingStyles.headingSize} ${spacingStyles.headerGap}`}>
                Technical Skills
              </h2>
              <div className="space-y-1.5 pt-1">
                {skills.map((cat, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row sm:items-baseline text-xs gap-1 sm:gap-2">
                    <span className="font-bold text-slate-900 shrink-0 min-w-[170px]">
                      <InlineEdit
                        value={cat.category}
                        placeholder="Category"
                        onSave={(val) => {
                          const updated = [...skills];
                          updated[idx] = { ...updated[idx], category: val };
                          updateTopLevel('skills', updated);
                        }}
                        onSelect={() => onSelectSection?.('skills')}
                      />:
                    </span>
                    <span className="text-slate-700">
                      <InlineEdit
                        value={Array.isArray(cat.skills) ? cat.skills.join(', ') : ''}
                        placeholder="Skills list"
                        onSave={(val) => {
                          const updated = [...skills];
                          updated[idx] = {
                            ...updated[idx],
                            skills: val.split(',').map((s) => s.trim()).filter(Boolean)
                          };
                          updateTopLevel('skills', updated);
                        }}
                        onSelect={() => onSelectSection?.('skills')}
                      />
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Projects */}
          {projects.length > 0 && (
            <div className={spacingStyles.sectionGap}>
              <h2 className={`font-bold uppercase tracking-wider text-blue-900 border-b-2 border-blue-600 pb-1 ${spacingStyles.headingSize} ${spacingStyles.headerGap}`}>
                Key Technical Projects
              </h2>
              <div className={spacingStyles.itemGap}>
                {projects.map((proj, idx) => (
                  <div key={proj.id || idx} className="space-y-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-1">
                      <div className="flex items-center space-x-2">
                        <InlineEdit
                          as="span"
                          value={proj.title}
                          placeholder="Project Title"
                          onSave={(val) => {
                            const updated = [...projects];
                            updated[idx] = { ...updated[idx], title: val };
                            updateTopLevel('projects', updated);
                          }}
                          onSelect={() => onSelectSection?.('projects')}
                          className="font-bold text-slate-900 text-sm"
                        />
                        {proj.role && <span className="text-slate-500 italic">({proj.role})</span>}
                      </div>
                      {proj.technologies && proj.technologies.length > 0 && (
                        <span className="text-[11px] font-mono text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          {proj.technologies.join(' • ')}
                        </span>
                      )}
                    </div>
                    {proj.bullets && proj.bullets.length > 0 && (
                      <ul className={`list-disc list-outside ml-4 text-slate-700 ${spacingStyles.bulletGap} ${spacingStyles.bulletText}`}>
                        {proj.bullets.map((b, bIdx) => (
                          <li key={bIdx} className="leading-snug">
                            <InlineEdit
                              value={b}
                              placeholder="Action verb bullet point..."
                              onSave={(val) => {
                                const updated = [...projects];
                                const updatedBullets = [...(updated[idx].bullets || [])];
                                updatedBullets[bIdx] = val;
                                updated[idx] = { ...updated[idx], bullets: updatedBullets };
                                updateTopLevel('projects', updated);
                              }}
                              onSelect={() => onSelectSection?.('projects')}
                            />
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Work Experience / Internships (if present) */}
          {experience.length > 0 && (
            <div className={spacingStyles.sectionGap}>
              <h2 className={`font-bold uppercase tracking-wider text-blue-900 border-b-2 border-blue-600 pb-1 ${spacingStyles.headingSize} ${spacingStyles.headerGap}`}>
                Work Experience & Internships
              </h2>
              <div className={spacingStyles.itemGap}>
                {experience.map((exp, idx) => (
                  <div key={exp.id || idx} className="space-y-1">
                    <div className="flex justify-between items-baseline text-xs">
                      <div>
                        <span className="font-bold text-slate-900 text-sm">{exp.role}</span>
                        <span className="text-slate-600 font-medium"> — {exp.company}</span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-500">
                        {exp.startDate} {exp.endDate ? `– ${exp.endDate}` : ''}
                      </span>
                    </div>
                    {exp.bullets && exp.bullets.length > 0 && (
                      <ul className={`list-disc list-outside ml-4 text-slate-700 ${spacingStyles.bulletGap} ${spacingStyles.bulletText}`}>
                        {exp.bullets.map((b, bIdx) => (
                          <li key={bIdx} className="leading-snug">
                            <InlineEdit
                              value={b}
                              placeholder="Experience bullet..."
                              onSave={(val) => {
                                const updated = [...experience];
                                const updatedBullets = [...(updated[idx].bullets || [])];
                                updatedBullets[bIdx] = val;
                                updated[idx] = { ...updated[idx], bullets: updatedBullets };
                                updateTopLevel('experience', updated);
                              }}
                              onSelect={() => onSelectSection?.('experience')}
                            />
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {education.length > 0 && (
            <div className={spacingStyles.sectionGap}>
              <h2 className={`font-bold uppercase tracking-wider text-blue-900 border-b-2 border-blue-600 pb-1 ${spacingStyles.headingSize} ${spacingStyles.headerGap}`}>
                Education
              </h2>
              <div className={spacingStyles.itemGap}>
                {education.map((edu, idx) => (
                  <div key={edu.id || idx} className="space-y-0.5">
                    <div className="flex justify-between items-baseline text-xs">
                      <span className="font-bold text-slate-900 text-sm">
                        <InlineEdit
                          value={edu.institution}
                          placeholder="College / Institute"
                          onSave={(val) => {
                            const updated = [...education];
                            updated[idx] = { ...updated[idx], institution: val };
                            updateTopLevel('education', updated);
                          }}
                          onSelect={() => onSelectSection?.('education')}
                        />
                      </span>
                      <span className="text-[11px] font-mono text-slate-500">{edu.endYear}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs text-slate-700">
                      <span>{edu.degree} {edu.fieldOfStudy ? `in ${edu.fieldOfStudy}` : ''}</span>
                      {edu.cgpaOrPercentage && (
                        <span className="font-semibold text-blue-800">{edu.cgpaOrPercentage}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Certifications & Achievements in 2-column footer */}
          {(certifications.length > 0 || achievements.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              {certifications.length > 0 && (
                <div>
                  <h3 className={`font-bold uppercase tracking-wider text-blue-900 border-b border-slate-200 pb-1 mb-1.5 ${spacingStyles.headingSize}`}>
                    Certifications
                  </h3>
                  <ul className="space-y-1 text-xs text-slate-700">
                    {certifications.map((c, idx) => (
                      <li key={idx} className="flex justify-between items-center">
                        <span className="font-medium">• {c.name}</span>
                        {c.date && <span className="text-[11px] font-mono text-slate-400">{c.date}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {achievements.length > 0 && (
                <div>
                  <h3 className={`font-bold uppercase tracking-wider text-blue-900 border-b border-slate-200 pb-1 mb-1.5 ${spacingStyles.headingSize}`}>
                    Key Achievements
                  </h3>
                  <ul className="space-y-1 text-xs text-slate-700">
                    {achievements.map((a, idx) => (
                      <li key={idx}>
                        <span className="font-medium">• {a.title}</span>
                        {a.description && <span className="text-[11px] text-slate-500 block ml-3">{a.description}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==========================================
  // TEMPLATE 2: CLASSIC (Traditional Centered Header, Recruiter Standard)
  // ==========================================
  if (template === 'classic') {
    return (
      <div
        id={id}
        className={`bg-white text-slate-900 shadow-lg rounded-xl print:shadow-none print:rounded-none transition-all mx-auto w-full max-w-[850px] min-h-[1100px] border border-slate-200 print:border-none ${fontClass} ${className}`}
        style={{ boxSizing: 'border-box' }}
      >
        <div className={spacingStyles.padding}>
          {/* Centered Classic Header */}
          <div className="text-center pb-4 mb-4 border-b-2 border-slate-900">
            <InlineEdit
              as="h1"
              value={contact.fullName || ''}
              placeholder="Candidate Full Name"
              onSave={(val) => updateContact('fullName', val)}
              onSelect={() => onSelectSection?.('profile', 'fullName')}
              className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 uppercase"
            />
            <p className="text-xs sm:text-sm font-semibold tracking-wider uppercase text-slate-600 mt-1">
              <InlineEdit
                as="span"
                value={resume.targetRole || ''}
                placeholder="Target Job Role"
                onSave={(val) => updateTopLevel('targetRole', val)}
                onSelect={() => onSelectSection?.('profile', 'targetRole')}
              />
              {resume.targetCompany ? ` • ${resume.targetCompany}` : ''}
            </p>

            <div className="mt-2.5 flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-slate-700 font-medium">
              {contact.email && (
                <span>
                  <InlineEdit
                    value={contact.email}
                    placeholder="email"
                    onSave={(val) => updateContact('email', val)}
                    onSelect={() => onSelectSection?.('profile', 'email')}
                  />
                </span>
              )}
              {contact.phone && (
                <span>
                  •{' '}
                  <InlineEdit
                    value={contact.phone}
                    placeholder="phone"
                    onSave={(val) => updateContact('phone', val)}
                    onSelect={() => onSelectSection?.('profile', 'phone')}
                  />
                </span>
              )}
              {contact.location && (
                <span>
                  •{' '}
                  <InlineEdit
                    value={contact.location}
                    placeholder="location"
                    onSave={(val) => updateContact('location', val)}
                    onSelect={() => onSelectSection?.('profile', 'location')}
                  />
                </span>
              )}
              {contact.linkedin && <span>• {contact.linkedin.replace(/^https?:\/\/(www\.)?/, '')}</span>}
              {contact.github && <span>• {contact.github.replace(/^https?:\/\/(www\.)?/, '')}</span>}
            </div>
          </div>

          {/* Summary */}
          {summary && (
            <div className={spacingStyles.sectionGap}>
              <h2 className={`font-bold uppercase tracking-wider text-slate-900 border-b border-slate-400 pb-0.5 ${spacingStyles.headingSize} ${spacingStyles.headerGap}`}>
                Professional Summary
              </h2>
              <InlineEdit
                as="p"
                multiline
                value={summary}
                placeholder="Summary..."
                onSave={(val) => updateTopLevel('summary', val)}
                onSelect={() => onSelectSection?.('profile', 'summary')}
                className={`text-slate-800 leading-relaxed ${spacingStyles.textSize}`}
              />
            </div>
          )}

          {/* Technical Skills */}
          {skills.length > 0 && (
            <div className={spacingStyles.sectionGap}>
              <h2 className={`font-bold uppercase tracking-wider text-slate-900 border-b border-slate-400 pb-0.5 ${spacingStyles.headingSize} ${spacingStyles.headerGap}`}>
                Technical Skills
              </h2>
              <div className="space-y-1">
                {skills.map((cat, idx) => (
                  <div key={idx} className="text-xs">
                    <span className="font-bold text-slate-900">{cat.category}: </span>
                    <span className="text-slate-800">{cat.skills.join(', ')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Key Projects */}
          {projects.length > 0 && (
            <div className={spacingStyles.sectionGap}>
              <h2 className={`font-bold uppercase tracking-wider text-slate-900 border-b border-slate-400 pb-0.5 ${spacingStyles.headingSize} ${spacingStyles.headerGap}`}>
                Technical Projects
              </h2>
              <div className={spacingStyles.itemGap}>
                {projects.map((proj, idx) => (
                  <div key={proj.id || idx} className="space-y-0.5">
                    <div className="flex justify-between items-baseline text-xs">
                      <span className="font-bold text-slate-900 text-sm">
                        <InlineEdit
                          value={proj.title}
                          placeholder="Project Title"
                          onSave={(val) => {
                            const updated = [...projects];
                            updated[idx] = { ...updated[idx], title: val };
                            updateTopLevel('projects', updated);
                          }}
                          onSelect={() => onSelectSection?.('projects')}
                        />
                      </span>
                      {proj.technologies && proj.technologies.length > 0 && (
                        <span className="text-[11px] font-mono text-slate-600">[{proj.technologies.join(', ')}]</span>
                      )}
                    </div>
                    {proj.bullets && proj.bullets.length > 0 && (
                      <ul className={`list-disc list-outside ml-4 text-slate-800 ${spacingStyles.bulletGap} ${spacingStyles.bulletText}`}>
                        {proj.bullets.map((b, bIdx) => (
                          <li key={bIdx} className="leading-snug">{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education */}
          {education.length > 0 && (
            <div className={spacingStyles.sectionGap}>
              <h2 className={`font-bold uppercase tracking-wider text-slate-900 border-b border-slate-400 pb-0.5 ${spacingStyles.headingSize} ${spacingStyles.headerGap}`}>
                Education
              </h2>
              <div className={spacingStyles.itemGap}>
                {education.map((edu, idx) => (
                  <div key={edu.id || idx} className="space-y-0.5">
                    <div className="flex justify-between items-baseline text-xs">
                      <span className="font-bold text-slate-900">{edu.institution}</span>
                      <span className="text-[11px] font-mono text-slate-600">{edu.endYear}</span>
                    </div>
                    <div className="flex justify-between text-xs text-slate-700">
                      <span>{edu.degree} {edu.fieldOfStudy ? `in ${edu.fieldOfStudy}` : ''}</span>
                      {edu.cgpaOrPercentage && <span className="font-semibold">{edu.cgpaOrPercentage}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==========================================
  // TEMPLATE 3: MINIMAL (Monochrome, Dense High-Impact White Space)
  // ==========================================
  return (
    <div
      id={id}
      className={`bg-white text-zinc-900 shadow-lg rounded-xl print:shadow-none print:rounded-none transition-all mx-auto w-full max-w-[850px] min-h-[1100px] border border-zinc-200 print:border-none ${fontClass} ${className}`}
      style={{ boxSizing: 'border-box' }}
    >
      <div className={spacingStyles.padding}>
        {/* Minimal Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start border-b border-zinc-300 pb-4 mb-5 gap-3">
          <div>
            <InlineEdit
              as="h1"
              value={contact.fullName || ''}
              placeholder="Candidate Full Name"
              onSave={(val) => updateContact('fullName', val)}
              onSelect={() => onSelectSection?.('profile', 'fullName')}
              className="text-3xl font-extrabold tracking-tighter text-zinc-950 uppercase"
            />
            <p className="text-xs font-mono font-medium uppercase tracking-widest text-zinc-500 mt-1">
              <InlineEdit
                as="span"
                value={resume.targetRole || ''}
                placeholder="Target Role"
                onSave={(val) => updateTopLevel('targetRole', val)}
                onSelect={() => onSelectSection?.('profile', 'targetRole')}
              />
            </p>
          </div>

          <div className="text-xs text-right sm:text-right font-mono text-zinc-600 space-y-0.5">
            <div>
              <InlineEdit
                value={contact.email || ''}
                placeholder="email"
                onSave={(val) => updateContact('email', val)}
                onSelect={() => onSelectSection?.('profile', 'email')}
              />
            </div>
            <div>
              <InlineEdit
                value={contact.phone || ''}
                placeholder="phone"
                onSave={(val) => updateContact('phone', val)}
                onSelect={() => onSelectSection?.('profile', 'phone')}
              />
            </div>
            <div>{contact.location}</div>
          </div>
        </div>

        {/* Minimal Summary */}
        {summary && (
          <div className={spacingStyles.sectionGap}>
            <p className="text-xs font-mono uppercase tracking-widest text-zinc-400 mb-1">
              Summary
            </p>
            <InlineEdit
              as="p"
              multiline
              value={summary}
              placeholder="Summary text..."
              onSave={(val) => updateTopLevel('summary', val)}
              onSelect={() => onSelectSection?.('profile', 'summary')}
              className={`text-zinc-700 leading-relaxed ${spacingStyles.textSize}`}
            />
          </div>
        )}

        {/* Minimal Skills */}
        {skills.length > 0 && (
          <div className={spacingStyles.sectionGap}>
            <p className="text-xs font-mono uppercase tracking-widest text-zinc-400 mb-1">
              Technical Skills
            </p>
            <div className="space-y-1">
              {skills.map((cat, idx) => (
                <div key={idx} className="text-xs">
                  <span className="font-semibold text-zinc-900">{cat.category}: </span>
                  <span className="text-zinc-600">{cat.skills.join(', ')}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Minimal Projects */}
        {projects.length > 0 && (
          <div className={spacingStyles.sectionGap}>
            <p className="text-xs font-mono uppercase tracking-widest text-zinc-400 mb-2">
              Projects
            </p>
            <div className={spacingStyles.itemGap}>
              {projects.map((proj, idx) => (
                <div key={proj.id || idx} className="space-y-1">
                  <div className="flex justify-between items-baseline text-xs">
                    <span className="font-bold text-zinc-900">
                      <InlineEdit
                        value={proj.title}
                        placeholder="Project Title"
                        onSave={(val) => {
                          const updated = [...projects];
                          updated[idx] = { ...updated[idx], title: val };
                          updateTopLevel('projects', updated);
                        }}
                        onSelect={() => onSelectSection?.('projects')}
                      />
                    </span>
                    {proj.technologies && (
                      <span className="text-[10.5px] font-mono text-zinc-500">{proj.technologies.join(', ')}</span>
                    )}
                  </div>
                  {proj.bullets && proj.bullets.length > 0 && (
                    <ul className={`list-disc list-outside ml-4 text-zinc-700 ${spacingStyles.bulletGap} ${spacingStyles.bulletText}`}>
                      {proj.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="leading-snug">{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Minimal Education */}
        {education.length > 0 && (
          <div className={spacingStyles.sectionGap}>
            <p className="text-xs font-mono uppercase tracking-widest text-zinc-400 mb-2">
              Education
            </p>
            <div className={spacingStyles.itemGap}>
              {education.map((edu, idx) => (
                <div key={edu.id || idx} className="text-xs space-y-0.5">
                  <div className="flex justify-between font-medium text-zinc-900">
                    <span>{edu.institution}</span>
                    <span className="font-mono text-zinc-500">{edu.endYear}</span>
                  </div>
                  <div className="text-zinc-600">
                    {edu.degree} {edu.fieldOfStudy ? `— ${edu.fieldOfStudy}` : ''} {edu.cgpaOrPercentage ? `(${edu.cgpaOrPercentage})` : ''}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
