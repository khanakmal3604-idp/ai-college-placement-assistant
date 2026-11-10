import React from 'react';
import {
  GraduationCap,
  Award,
  Briefcase,
  Code2,
  FolderGit2,
  Building2,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Target,
  LogOut,
  Mail,
  AlertTriangle,
  BadgeCheck,
  ExternalLink,
  Github,
  Globe,
  Compass
} from 'lucide-react';
import {
  ResumeAiAnalysis,
  UploadedFileMeta,
  PlacementAnalysisResult,
  NavigationPage
} from '../../types';
import { useAuth } from '../../context/AuthContext';

interface ProfilePageProps {
  aiAnalysis: ResumeAiAnalysis | null;
  uploadedFile: UploadedFileMeta | null;
  result: PlacementAnalysisResult | null;
  targetCompany: string;
  targetRole: string;
  onNavigate: (page: NavigationPage) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  aiAnalysis,
  uploadedFile,
  result,
  targetCompany,
  targetRole,
  onNavigate
}) => {
  const { user, signOut, isDemoMode } = useAuth();

  const isSampleResume =
    uploadedFile?.name === 'Sample_SDE_Resume.pdf' ||
    uploadedFile?.name === 'Sample_DA_Resume.pdf' ||
    uploadedFile?.name === 'Sample_FE_Resume.pdf';

  const candidateName =
    uploadedFile && !isSampleResume
      ? aiAnalysis?.candidateName || user?.name || uploadedFile.name.replace(/\.[^/.]+$/, '')
      : isDemoMode
      ? aiAnalysis?.candidateName || 'Sample Candidate'
      : user?.name || aiAnalysis?.candidateName || 'Student Candidate';

  const branch = aiAnalysis?.engineeringBranch && aiAnalysis.engineeringBranch !== 'Not specified'
    ? aiAnalysis.engineeringBranch
    : aiAnalysis?.education?.[0]?.branch || 'Not specified';

  const userEmail =
    user?.email ||
    (isDemoMode && (!uploadedFile || isSampleResume)
      ? 'sample.track@placementor.edu'
      : 'student@university.edu');
  const cgpa = aiAnalysis?.cgpa || 'Pending Extraction';
  const skills = aiAnalysis?.skills || [];
  const education = aiAnalysis?.education || [];
  const projects = aiAnalysis?.projects || [];
  const experience = aiAnalysis?.workExperience || [];
  const certifications = aiAnalysis?.certifications || [];

  const hasResume = uploadedFile !== null || isDemoMode;

  const getInitials = (name: string) => {
    if (!name) return 'ST';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div id="profile-page" className="space-y-6">
      
      {/* 1. Profile Hero Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          
          <div className="flex items-center space-x-4 sm:space-x-5">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-blue-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-xs shrink-0 overflow-hidden">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={candidateName}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span>{getInitials(candidateName)}</span>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                  {candidateName}
                </h1>
                {branch !== 'Not specified' && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                    {branch}
                  </span>
                )}
                {isDemoMode ? (
                  <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Sample Track Active
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    Authenticated Account
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>{userEmail}</span>
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-500 dark:text-slate-400">
                {cgpa !== 'Pending Extraction' && (
                  <>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      CGPA: <span className="font-mono text-blue-600 dark:text-blue-400">{cgpa}</span>
                    </span>
                    <span>•</span>
                  </>
                )}
                <span>
                  Active Resume:{' '}
                  <strong className="text-slate-700 dark:text-slate-300">
                    {uploadedFile?.name || (isDemoMode ? 'Sample_Resume.pdf' : 'No Resume Uploaded')}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-col items-start sm:items-end gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('resume-analysis')}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{hasResume ? 'Inspect Resume' : 'Upload Resume'}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('job-matching')}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-colors cursor-pointer"
            >
              <Target className="w-3.5 h-3.5" />
              <span>Job Match Score</span>
            </button>

            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 transition-colors border border-rose-200 dark:border-rose-900/60 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>

        </div>
      </div>

      {/* 2. Target Placement Preferences & Stats Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Placement Target Preferences */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center space-x-2">
              <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Placement Targets & Preferences
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('job-matching')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Edit Target
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-400">
                Primary Target Company
              </span>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {targetCompany || 'Not Configured'}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Target Role: {targetRole || 'Software Development Engineer'}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-1">
              <span className="text-[10px] font-bold uppercase text-slate-400">
                Current Semantic Match
              </span>
              <div className="flex items-baseline space-x-2">
                <span className="text-lg font-black text-blue-600 dark:text-blue-400 font-mono">
                  {result ? `${result.overallScore}%` : '--'}
                </span>
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  {result?.matchStatus || 'Pending Analysis'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {result ? 'Evaluated against target job description' : 'Run job matching to compute score'}
              </p>
            </div>
          </div>
        </div>

        {/* Certifications Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Award className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Certifications & Badges
            </h3>
          </div>

          <div className="space-y-2.5">
            {certifications.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                {hasResume ? 'No certifications listed in resume.' : 'Upload resume to extract certifications.'}
              </p>
            ) : (
              certifications.map((cert, cIdx) => (
                <div
                  key={cIdx}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex items-start space-x-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-snug">
                    {typeof cert === 'string' ? cert : cert.name}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* 3. Verified Skills Matrix */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-2">
            <Code2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Verified Technical Skills Inventory
            </h3>
          </div>
          <span className="text-xs text-slate-400">
            {skills.length} Technical Skills Extracted
          </span>
        </div>

        {skills.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400 space-y-2">
            <p>No verified skills extracted yet.</p>
            <button
              type="button"
              onClick={() => onNavigate('resume-analysis')}
              className="text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
            >
              Upload Resume to Extract Skills →
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {skills.map((skill, idx) => (
              <span
                key={idx}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50/70 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-100 dark:border-blue-900/60 flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* 4. Education, Projects & Experience Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Education & Experience */}
        <div className="space-y-6">
          
          {/* Education Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center space-x-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <GraduationCap className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Education
              </h3>
            </div>

            <div className="space-y-3">
              {education.length === 0 ? (
                <p className="text-xs text-slate-400 py-3 text-center">
                  No education history parsed yet.
                </p>
              ) : (
                education.map((edu, eIdx) => (
                  <div key={eIdx} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">{edu.degree}</h4>
                      {edu.year && <span className="text-[10px] text-slate-400 font-mono">{edu.year}</span>}
                    </div>
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">{edu.institution}</p>
                    {edu.branch && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        <Compass className="w-2.5 h-2.5" />
                        Specialization: {edu.branch}
                      </span>
                    )}
                    {edu.details && <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{edu.details}</p>}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Certifications Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center space-x-2">
                <BadgeCheck className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Certifications & Licenses
                </h3>
              </div>
              {certifications.length > 0 && (
                <span className="text-xs text-purple-600 dark:text-purple-400 font-semibold">
                  {certifications.length} verified
                </span>
              )}
            </div>

            <div className="space-y-2.5">
              {certifications.length === 0 ? (
                <p className="text-xs text-slate-400 py-3 text-center">
                  No certifications or licenses extracted yet.
                </p>
              ) : (
                certifications.map((cert, cIdx) => {
                  if (typeof cert === 'string') {
                    return (
                      <div key={cIdx} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex items-center space-x-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                        <span className="text-xs font-medium text-slate-800 dark:text-slate-200">{cert}</span>
                      </div>
                    );
                  }
                  return (
                    <div key={cIdx} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start space-x-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 mt-0.5 shrink-0" />
                          <div>
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white">{cert.name}</h4>
                            {cert.issuer && (
                              <p className="text-[11px] text-purple-700 dark:text-purple-300 font-medium">
                                Issued by {cert.issuer}
                              </p>
                            )}
                          </div>
                        </div>
                        {cert.date && <span className="text-[10px] text-slate-400 font-mono">{cert.date}</span>}
                      </div>
                      {(cert.credentialId || cert.credentialUrl) && (
                        <div className="pl-5.5 flex items-center gap-3 text-[10px] text-slate-500 pt-0.5">
                          {cert.credentialId && <span>ID: <code className="font-mono">{cert.credentialId}</code></span>}
                          {cert.credentialUrl && (
                            <a
                              href={cert.credentialUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-blue-600 hover:underline"
                            >
                              <span>Verify</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Work Experience Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center space-x-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <Briefcase className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Internships & Work Experience
              </h3>
            </div>

            <div className="space-y-3">
              {experience.length === 0 ? (
                <p className="text-xs text-slate-400 py-3 text-center">
                  No prior experience records parsed.
                </p>
              ) : (
                experience.map((exp, xIdx) => (
                  <div key={xIdx} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">{exp.role}</h4>
                      {exp.duration && <span className="text-[10px] text-slate-400 font-mono">{exp.duration}</span>}
                    </div>
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">{exp.organization}</p>
                    {exp.highlights && exp.highlights.length > 0 && (
                      <ul className="list-disc list-inside text-[11px] text-slate-500 dark:text-slate-400 space-y-0.5 pt-1">
                        {exp.highlights.map((h, hIdx) => (
                          <li key={hIdx}>{h}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Featured Projects Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center space-x-2">
              <FolderGit2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Featured Portfolio Projects
              </h3>
            </div>
            {projects.length > 0 && (
              <span className="text-xs text-teal-600 dark:text-teal-400 font-semibold">
                {projects.length} extracted
              </span>
            )}
          </div>

          <div className="space-y-3.5">
            {projects.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                No projects parsed yet. Upload your resume to extract portfolio projects.
              </p>
            ) : (
              projects.map((proj, pIdx) => (
                <div key={pIdx} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">{proj.title}</h4>
                    <div className="flex items-center space-x-1 shrink-0">
                      {proj.githubUrl && (
                        <a
                          href={proj.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white"
                          title="View on GitHub"
                        >
                          <Github className="w-3 h-3" />
                        </a>
                      )}
                      {proj.liveUrl && (
                        <a
                          href={proj.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1 rounded text-blue-500 hover:text-blue-700"
                          title="View Live"
                        >
                          <Globe className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">{proj.description}</p>

                  {proj.functionality && (
                    <p className="text-[10px] text-slate-600 dark:text-slate-300 bg-white/60 dark:bg-slate-900/60 p-1.5 rounded border border-slate-200/60 dark:border-slate-700/60">
                      <strong className="text-slate-700 dark:text-slate-200">Key Features: </strong>
                      {proj.functionality}
                    </p>
                  )}

                  {proj.contribution && (
                    <p className="text-[10px] text-blue-700 dark:text-blue-300 bg-blue-50/50 dark:bg-blue-950/40 p-1.5 rounded border border-blue-100 dark:border-blue-900/40">
                      <strong>Role: </strong>
                      {proj.contribution}
                    </p>
                  )}

                  {proj.achievements && (
                    <p className="text-[10px] text-emerald-700 dark:text-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/40 p-1.5 rounded border border-emerald-100 dark:border-emerald-900/40">
                      <strong>Impact: </strong>
                      {proj.achievements}
                    </p>
                  )}

                  {proj.technologies && proj.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {proj.technologies.map((t, tIdx) => (
                        <span key={tIdx} className="px-2 py-0.5 rounded text-[10px] font-mono bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
