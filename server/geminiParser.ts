import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import dotenv from 'dotenv';
import { PlacementAnalysisResult } from '../src/types';

dotenv.config();

export interface EducationRecord {
  degree: string;
  institution: string;
  branch?: string;
  year?: string;
  details?: string;
}

export interface ProjectRecord {
  title: string;
  description: string;
  technologies?: string[];
  functionality?: string;
  contribution?: string;
  achievements?: string;
  githubUrl?: string;
  liveUrl?: string;
}

export interface CertificationRecord {
  name: string;
  issuer?: string;
  date?: string;
  credentialId?: string;
  credentialUrl?: string;
}

export interface ExperienceRecord {
  role: string;
  organization: string;
  duration?: string;
  highlights?: string[];
}

export interface ResumeAiAnalysis {
  candidateName: string;
  cgpa: string;
  engineeringBranch?: string;
  skills: string[];
  education: EducationRecord[];
  projects: ProjectRecord[];
  workExperience: ExperienceRecord[];
  certifications: (string | CertificationRecord)[];
  achievements?: string[];
  summary?: string;
}

// Helper to normalize parsed resume data ensuring accurate branch, all projects, and certifications
export function normalizeAnalysisResult(raw: any): ResumeAiAnalysis {
  const sanitizeStr = (val: any, fallback = 'Not found'): string => {
    if (!val || typeof val !== 'string' || val.trim() === '') return fallback;
    return val.trim();
  };

  const sanitizeStrArray = (arr: any): string[] => {
    if (!Array.isArray(arr) || arr.length === 0) return [];
    return arr
      .map((s) => (typeof s === 'string' ? s.trim() : ''))
      .filter((s) => s.length > 0 && s.toLowerCase() !== 'not found' && s.toLowerCase() !== 'not specified');
  };

  const candidateName = sanitizeStr(raw?.candidateName, 'Candidate');
  const cgpa = sanitizeStr(raw?.cgpa, 'Not found');
  const summary = sanitizeStr(raw?.summary, 'Not found');
  const skills = sanitizeStrArray(raw?.skills);

  // 1. Engineering Branch Resolution (Explicitly grounded, no default CSE)
  let engineeringBranch = 'Not specified';
  if (raw?.engineeringBranch && typeof raw.engineeringBranch === 'string') {
    const candidateBranch = raw.engineeringBranch.trim();
    if (candidateBranch && candidateBranch.toLowerCase() !== 'not found' && candidateBranch.toLowerCase() !== 'not specified') {
      engineeringBranch = candidateBranch;
    }
  }

  // 2. Education
  let education: EducationRecord[] = [];
  if (Array.isArray(raw?.education) && raw.education.length > 0) {
    education = raw.education.map((item: any) => {
      const branchItem = item?.branch && typeof item.branch === 'string' ? item.branch.trim() : undefined;
      const cleanBranchItem = branchItem && branchItem.toLowerCase() !== 'not found' && branchItem.toLowerCase() !== 'not specified' ? branchItem : undefined;

      // If top-level branch wasn't determined yet but degree item specifies it, use it
      if (engineeringBranch === 'Not specified' && cleanBranchItem) {
        engineeringBranch = cleanBranchItem;
      }

      return {
        degree: sanitizeStr(item?.degree, 'Degree Not Specified'),
        institution: sanitizeStr(item?.institution, 'Institution Not Specified'),
        branch: cleanBranchItem,
        year: item?.year && item.year !== 'Not found' ? sanitizeStr(item.year, '') : undefined,
        details: item?.details && item.details !== 'Not found' ? sanitizeStr(item.details, '') : undefined,
      };
    });
  }
  if (education.length === 0) {
    education = [{ degree: 'Degree Not Specified', institution: 'Institution Not Specified', branch: 'Not specified' }];
  }

  // 3. Projects - Extract ALL projects without stopping, capturing full technical depth
  let projects: ProjectRecord[] = [];
  if (Array.isArray(raw?.projects) && raw.projects.length > 0) {
    projects = raw.projects
      .map((item: any) => {
        const title = sanitizeStr(item?.title, '');
        if (!title || title.toLowerCase() === 'not found' || title.toLowerCase() === 'not specified') {
          return null;
        }

        const description = sanitizeStr(item?.description, 'Practical engineering project implementation.');
        const technologies = Array.isArray(item?.technologies)
          ? item.technologies.map((t: any) => (typeof t === 'string' ? t.trim() : '')).filter(Boolean)
          : [];

        const functionality = item?.functionality && typeof item.functionality === 'string' && item.functionality.trim() && item.functionality.toLowerCase() !== 'not found' && item.functionality.toLowerCase() !== 'not specified'
          ? item.functionality.trim()
          : undefined;

        const contribution = item?.contribution && typeof item.contribution === 'string' && item.contribution.trim() && item.contribution.toLowerCase() !== 'not found' && item.contribution.toLowerCase() !== 'not specified'
          ? item.contribution.trim()
          : undefined;

        const achievements = item?.achievements && typeof item.achievements === 'string' && item.achievements.trim() && item.achievements.toLowerCase() !== 'not found' && item.achievements.toLowerCase() !== 'not specified'
          ? item.achievements.trim()
          : undefined;

        const githubUrl = item?.githubUrl && typeof item.githubUrl === 'string' && item.githubUrl.trim() ? item.githubUrl.trim() : undefined;
        const liveUrl = item?.liveUrl && typeof item.liveUrl === 'string' && item.liveUrl.trim() ? item.liveUrl.trim() : undefined;

        return {
          title,
          description,
          technologies,
          functionality,
          contribution,
          achievements,
          githubUrl,
          liveUrl,
        };
      })
      .filter((p): p is ProjectRecord => p !== null);
  }

  // 4. Certifications - capture structured metadata (issuer, date, credential ID/URL)
  let certifications: (string | CertificationRecord)[] = [];
  if (Array.isArray(raw?.certifications) && raw.certifications.length > 0) {
    certifications = raw.certifications
      .map((item: any) => {
        if (typeof item === 'string') {
          const s = item.trim();
          return s && s.toLowerCase() !== 'not found' && s.toLowerCase() !== 'not specified' ? s : null;
        }
        if (typeof item === 'object' && item !== null) {
          const name = sanitizeStr(item.name || item.title, '');
          if (!name || name.toLowerCase() === 'not found' || name.toLowerCase() === 'not specified') return null;

          const issuer = item.issuer && typeof item.issuer === 'string' && item.issuer.trim() && item.issuer.toLowerCase() !== 'not found' && item.issuer.toLowerCase() !== 'not specified'
            ? item.issuer.trim()
            : undefined;

          const date = item.date && typeof item.date === 'string' && item.date.trim() && item.date.toLowerCase() !== 'not found' && item.date.toLowerCase() !== 'not specified'
            ? item.date.trim()
            : undefined;

          const credentialId = item.credentialId && typeof item.credentialId === 'string' && item.credentialId.trim() && item.credentialId.toLowerCase() !== 'not found' && item.credentialId.toLowerCase() !== 'not specified'
            ? item.credentialId.trim()
            : undefined;

          const credentialUrl = item.credentialUrl && typeof item.credentialUrl === 'string' && item.credentialUrl.trim() && item.credentialUrl.toLowerCase() !== 'not found' && item.credentialUrl.toLowerCase() !== 'not specified'
            ? item.credentialUrl.trim()
            : undefined;

          return {
            name,
            issuer,
            date,
            credentialId,
            credentialUrl,
          };
        }
        return null;
      })
      .filter((c): c is (string | CertificationRecord) => c !== null);
  }

  // 5. Work Experience
  let workExperience: ExperienceRecord[] = [];
  if (Array.isArray(raw?.workExperience) && raw.workExperience.length > 0) {
    workExperience = raw.workExperience
      .map((item: any) => {
        const role = sanitizeStr(item?.role, '');
        const organization = sanitizeStr(item?.organization, '');
        if ((!role || role.toLowerCase() === 'not found') && (!organization || organization.toLowerCase() === 'not found')) {
          return null;
        }
        return {
          role: role || 'Role Not Specified',
          organization: organization || 'Organization Not Specified',
          duration: item?.duration && typeof item.duration === 'string' && item.duration.toLowerCase() !== 'not found' ? item.duration.trim() : undefined,
          highlights: Array.isArray(item?.highlights)
            ? item.highlights.map((h: any) => (typeof h === 'string' ? h.trim() : '')).filter(Boolean)
            : [],
        };
      })
      .filter((w): w is ExperienceRecord => w !== null);
  }

  // 6. Achievements
  const achievements = sanitizeStrArray(raw?.achievements);

  return {
    candidateName,
    cgpa,
    engineeringBranch,
    skills,
    education,
    projects,
    workExperience,
    certifications,
    achievements,
    summary,
  };
}

export function normalizeJobMatchResult(
  raw: any,
  company: string,
  role: string,
  resumeFileName: string
): PlacementAnalysisResult {
  const clamp = (val: any, min: number, max: number, fallback: number): number => {
    const num = typeof val === 'number' ? val : parseInt(val, 10);
    if (isNaN(num)) return fallback;
    return Math.max(min, Math.min(max, Math.round(num)));
  };

  const overallScore = clamp(raw?.overallMatchScore ?? raw?.overallScore, 0, 100, 75);
  const skillsMatchPercentage = clamp(raw?.skillsMatchScore ?? raw?.skillsMatchPercentage, 0, 100, 70);
  const atsReadabilityScore = clamp(
    raw?.atsReadabilityScore ?? Math.round(overallScore * 0.4 + skillsMatchPercentage * 0.4 + 20),
    0,
    100,
    80
  );

  let matchStatus: 'High Match' | 'Competitive' | 'Moderate Gap' | 'Needs Significant Preparation' = 'Competitive';
  if (overallScore >= 80) matchStatus = 'High Match';
  else if (overallScore >= 65) matchStatus = 'Competitive';
  else if (overallScore >= 50) matchStatus = 'Moderate Gap';
  else matchStatus = 'Needs Significant Preparation';

  const matchedSkills: string[] = Array.isArray(raw?.matchedSkills)
    ? raw.matchedSkills.map(String).filter(Boolean)
    : ['Core Technical Skills'];

  const missingSkillsList: string[] = Array.isArray(raw?.missingSkills)
    ? raw.missingSkills.map(String).filter(Boolean)
    : [];

  const jobRequirements: string[] = Array.isArray(raw?.jobRequirements)
    ? raw.jobRequirements.map(String).filter(Boolean)
    : ['Key Domain Qualifications'];

  const keyStrengthsList: string[] = Array.isArray(raw?.keyStrengths)
    ? raw.keyStrengths.map(String).filter(Boolean)
    : ['Demonstrated foundation in technical coursework and projects.'];

  const importantSkillGaps: string[] = Array.isArray(raw?.importantSkillGaps)
    ? raw.importantSkillGaps.map(String).filter(Boolean)
    : missingSkillsList;

  const summaryHeadline =
    typeof raw?.summaryHeadline === 'string' && raw.summaryHeadline.trim()
      ? raw.summaryHeadline.trim()
      : `${overallScore}% Alignment with ${role || 'Target Role'} at ${company || 'Campus Placement'}`;

  const summaryText =
    typeof raw?.summaryText === 'string' && raw.summaryText.trim()
      ? raw.summaryText.trim()
      : `Profile matches ${matchedSkills.length} target competencies with ${missingSkillsList.length} identifiable skill gap(s).`;

  const skillBreakdown = [
    {
      category: 'Target Technical Skills',
      score: skillsMatchPercentage,
      matched: matchedSkills.length > 0 ? matchedSkills : ['Core Requirements Found'],
      missing: missingSkillsList,
    },
    {
      category: 'Job Requirements & Qualifications',
      score: overallScore,
      matched: jobRequirements.slice(0, 4),
      missing: importantSkillGaps.slice(0, 3),
    },
  ];

  const strongSkills = matchedSkills.map((skillName) => ({
    name: skillName,
    context: 'Directly supported by candidate resume and required by target job.',
    proficiency: 'Proficient' as const,
    matchLevel: 'Direct Match' as const,
  }));

  const missingSkills = (missingSkillsList.length > 0 ? missingSkillsList : importantSkillGaps).map((skillName, idx) => ({
    name: skillName,
    impact: (idx === 0 ? 'High' : idx === 1 ? 'Medium' : 'Low') as 'High' | 'Medium' | 'Low',
    reason: 'Listed in target job description but not explicitly substantiated in resume.',
    learningTime: '1-2 Weeks',
    recommendedResource: 'Hands-on practice & sample portfolio projects',
  }));

  const keyStrengths = keyStrengthsList.map((strength, idx) => ({
    title: `Key Strength ${idx + 1}`,
    description: strength,
    evidence: 'Substantiated in candidate resume.',
  }));

  const actionableSuggestions = [
    {
      id: 'act-1',
      priority: 'P1' as const,
      area: 'Keywords / ATS' as const,
      currentObservation: missingSkillsList.length > 0
        ? `Missing keywords from JD: ${missingSkillsList.slice(0, 3).join(', ')}.`
        : 'Align resume terminology with job description keywords.',
      suggestion: 'Incorporate missing core skills directly into project bullet points with measurable impact metrics.',
    },
    {
      id: 'act-2',
      priority: 'P2' as const,
      area: 'Project Enhancement' as const,
      currentObservation: 'Highlight projects demonstrating the primary technical requirements.',
      suggestion: `Build or highlight a practical project featuring ${missingSkillsList[0] || matchedSkills[0] || 'core technologies'}.`,
    },
    {
      id: 'act-3',
      priority: 'P2' as const,
      area: 'Interview Alignment' as const,
      currentObservation: 'Prepare concise STAR stories for key technical competencies.',
      suggestion: `Prepare walkthroughs of how your background directly addresses the needs of ${company || 'the team'}.`,
    },
  ];

  const preparationRoadmap = [
    {
      weekNumber: 1,
      period: 'Week 1: Core Foundation & Gaps',
      theme: 'Core Foundation & Gaps',
      focus: `Address primary skill gaps (${missingSkillsList.slice(0, 2).join(', ') || 'Core concepts'})`,
      tasks: [
        `Review fundamentals and practice ${missingSkillsList[0] || matchedSkills[0] || 'core technical requirements'}`,
        'Build short proof-of-concept examples and practice problems',
        'Audit job description requirements against current knowledge base',
      ],
      milestones: ['Deep dive into job description requirements', 'Build short proof-of-concept examples'],
    },
    {
      weekNumber: 2,
      period: 'Week 2: Applied Projects',
      theme: 'Applied Projects & Portfolio',
      focus: 'Build or optimize projects aligned with role requirements',
      tasks: [
        'Develop or refine a showcase project highlighting target tech stack',
        'Add quantitative impact metrics to project documentation',
        'Push clean, documented code and architecture diagram to GitHub',
      ],
      milestones: ['Implement end-to-end features', 'Push well-documented code to GitHub'],
    },
    {
      weekNumber: 3,
      period: 'Week 3: Technical Problem Solving',
      theme: 'Technical Problem Solving',
      focus: 'Data structures, algorithms & domain problem solving',
      tasks: [
        'Practice top 15 medium algorithmic questions on core data structures',
        'Review core CS fundamentals (OOP, DBMS, OS, and System Design basics)',
        'Timed mock problem-solving sessions with dry runs',
      ],
      milestones: ['Practice relevant coding problems', 'Review system design & core fundamentals'],
    },
    {
      weekNumber: 4,
      period: 'Week 4: Mock Interviews & Pitch',
      theme: 'Mock Interviews & Pitch',
      focus: 'Behavioral prep & resume walkthrough',
      tasks: [
        'Formulate STAR responses for top projects and leadership experiences',
        `Prepare company-specific research for ${company || 'campus placement'} drives`,
        'Conduct peer mock interviews with timed resume walkthrough',
      ],
      milestones: ['Practice STAR format responses', 'Conduct peer mock interviews for target role'],
    },
  ];

  const mockInterviewQuestions = [
    {
      question: `How would your experience with ${matchedSkills[0] || 'your core technical skills'} help you contribute to ${company || 'our team'} in this ${role || 'role'}?`,
      category: 'Technical' as const,
      reasonForAsking: 'Tests practical application of candidate skills to role requirements.',
      idealAnswerTip: 'Highlight specific projects from your resume and quantify your contributions.',
    },
    {
      question: `Can you explain a challenging technical problem you solved using ${matchedSkills[1] || matchedSkills[0] || 'software development'}?`,
      category: 'System Design & Problem Solving' as const,
      reasonForAsking: 'Evaluates problem-solving methodology and technical depth.',
      idealAnswerTip: 'Structure using Situation-Task-Action-Result format with technical specifics.',
    },
    {
      question: `Why are you interested in joining ${company || 'our organization'} as a ${role || 'graduate engineer'}?`,
      category: 'Behavioral / HR' as const,
      reasonForAsking: 'Assesses cultural fit and role alignment.',
      idealAnswerTip: 'Reference specific products or engineering culture and link with your career goals.',
    },
  ];

  const todayStr = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return {
    overallScore,
    matchStatus,
    summaryHeadline,
    summaryText,
    analyzedAt: todayStr,
    targetCompany: company || 'Campus Placement',
    targetRole: role || 'Target Role',
    resumeFileName: resumeFileName || 'Resume.pdf',
    skillsMatchPercentage,
    atsReadabilityScore,
    skillBreakdown,
    strongSkills,
    missingSkills,
    keyStrengths,
    actionableSuggestions,
    preparationRoadmap,
    mockInterviewQuestions,
  };
}

export function heuristicParseResume(text: string): ResumeAiAnalysis {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const lowerText = text.toLowerCase();

  // 1. Candidate Name
  let candidateName = 'Candidate';
  for (const line of lines.slice(0, 6)) {
    if (
      !line.includes('@') &&
      !line.includes('http') &&
      !line.match(/\d{5,}/) &&
      line.length < 50 &&
      line.length > 2
    ) {
      const cleaned = line.replace(/^(name|resume|curriculum vitae)[:\s-]*/i, '').trim();
      if (cleaned.length > 2 && cleaned.split(/\s+/).length <= 4) {
        candidateName = cleaned;
        break;
      }
    }
  }

  // 2. CGPA / GPA
  let cgpa = 'Not specified';
  const cgpaMatch = text.match(/(?:cgpa|gpa|percentage|score|aggregate)[:\s]*([0-9]+(?:\.[0-9]+)?(?:\s*\/\s*10|\s*\/\s*4|\s*%)?)/i);
  if (cgpaMatch) {
    cgpa = cgpaMatch[1].trim();
  }

  // 3. Technical Skills
  const COMMON_SKILLS = [
    'Python', 'Java', 'C++', 'C', 'JavaScript', 'TypeScript', 'React', 'Node.js',
    'Express', 'HTML', 'CSS', 'SQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis',
    'AWS', 'Docker', 'Kubernetes', 'Git', 'Linux', 'Machine Learning', 'Deep Learning',
    'Data Structures & Algorithms', 'DSA', 'REST APIs', 'GraphQL', 'Tailwind CSS',
    'Django', 'Flask', 'Spring Boot', 'Next.js', 'Pandas', 'NumPy', 'TensorFlow',
    'PyTorch', 'Data Analysis', 'OOP', 'System Design', 'CI/CD', 'Firebase',
    'AutoCAD', 'SolidWorks', 'MATLAB', 'ANSYS', 'CATIA', 'LabVIEW', 'Embedded C',
    'VLSI', 'Verilog', 'VHDL', 'PLC', 'SCADA', 'Revit', 'STAAD Pro', 'Simulink'
  ];
  const detectedSkills = new Set<string>();
  for (const skill of COMMON_SKILLS) {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-zA-Z0-9#+])${escaped}([^a-zA-Z0-9#+]|$)`, 'i');
    if (regex.test(text)) {
      detectedSkills.add(skill === 'DSA' ? 'Data Structures & Algorithms' : skill);
    }
  }
  const skills = detectedSkills.size > 0 ? Array.from(detectedSkills) : ['Problem Solving', 'Analytical Thinking'];

  // 4. Branch identification - strictly from text without guessing
  let engineeringBranch = 'Not specified';
  const BRANCH_PATTERNS: { name: string; pattern: RegExp }[] = [
    { name: 'Mechanical Engineering', pattern: /\b(mechanical\s+engineering|b\.?tech\s*(?:in\s*)?mechanical|b\.?e\.?\s*(?:in\s*)?mechanical|department\s+of\s+mechanical)\b/i },
    { name: 'Civil Engineering', pattern: /\b(civil\s+engineering|b\.?tech\s*(?:in\s*)?civil|b\.?e\.?\s*(?:in\s*)?civil|department\s+of\s+civil)\b/i },
    { name: 'Electronics & Communication Engineering', pattern: /\b(electronics\s*(?:&|and)\s*communication|ece\b|b\.?tech\s*(?:in\s*)?ece|b\.?e\.?\s*(?:in\s*)?ece|electronics\s*engineering)\b/i },
    { name: 'Electrical & Electronics Engineering', pattern: /\b(electrical\s*(?:&|and)\s*electronics|eee\b|b\.?tech\s*(?:in\s*)?eee|b\.?e\.?\s*(?:in\s*)?eee|electrical\s*engineering)\b/i },
    { name: 'Artificial Intelligence & Machine Learning', pattern: /\b(artificial\s+intelligence\s*(?:&|and)\s*machine\s+learning|ai\s*(?:&|\/|\+)?\s*ml|b\.?tech\s*(?:in\s*)?(?:ai|aiml))\b/i },
    { name: 'Data Science', pattern: /\b(data\s+science|b\.?tech\s*(?:in\s*)?data\s+science)\b/i },
    { name: 'Information Technology', pattern: /\b(information\s+technology|b\.?tech\s*(?:in\s*)?it\b|b\.?e\.?\s*(?:in\s*)?it\b)\b/i },
    { name: 'Computer Science & Engineering', pattern: /\b(computer\s+science\s*(?:&|and)?\s*engineering|computer\s+science|cse\b|b\.?tech\s*(?:in\s*)?cse|b\.?e\.?\s*(?:in\s*)?cse)\b/i },
    { name: 'Chemical Engineering', pattern: /\b(chemical\s+engineering|b\.?tech\s*(?:in\s*)?chemical|b\.?e\.?\s*(?:in\s*)?chemical)\b/i },
    { name: 'Aerospace Engineering', pattern: /\b(aerospace\s+engineering|aeronautical\s+engineering)\b/i },
    { name: 'Biotechnology', pattern: /\b(biotechnology|bio-technology|biotech\s+engineering)\b/i },
    { name: 'Mechatronics Engineering', pattern: /\b(mechatronics\s+engineering|mechatronics)\b/i },
    { name: 'Automobile Engineering', pattern: /\b(automobile\s+engineering|automotive\s+engineering)\b/i },
  ];

  for (const bp of BRANCH_PATTERNS) {
    if (bp.pattern.test(text)) {
      engineeringBranch = bp.name;
      break;
    }
  }

  // 5. Education
  const education: EducationRecord[] = [];
  const degreeMatches = [
    { name: 'B.Tech', pattern: /\bb\.?tech\b|bachelor of technology/i },
    { name: 'B.E.', pattern: /\bb\.?e\.?\b|bachelor of engineering/i },
    { name: 'B.S.', pattern: /\bb\.?s\.?\b|bachelor of science/i },
    { name: 'M.Tech', pattern: /\bm\.?tech\b|master of technology/i },
    { name: 'M.S.', pattern: /\bm\.?s\.?\b|master of science/i },
    { name: 'MCA', pattern: /\bmca\b|master of computer applications/i },
    { name: 'Diploma', pattern: /\bdiploma\b/i },
  ];

  for (const dm of degreeMatches) {
    if (dm.pattern.test(text)) {
      const yearMatch = text.match(/\b(201\d|202\d)\b/);
      const degreeTitle = engineeringBranch !== 'Not specified'
        ? `${dm.name} in ${engineeringBranch}`
        : dm.name;

      education.push({
        degree: degreeTitle,
        institution: 'University / Institute of Technology',
        branch: engineeringBranch !== 'Not specified' ? engineeringBranch : undefined,
        year: yearMatch ? yearMatch[1] : undefined,
      });
      break;
    }
  }

  if (education.length === 0) {
    education.push({
      degree: engineeringBranch !== 'Not specified' ? `Undergraduate in ${engineeringBranch}` : 'Undergraduate Degree',
      institution: 'College / University',
      branch: engineeringBranch !== 'Not specified' ? engineeringBranch : undefined,
    });
  }

  // 6. Projects - extract all project sections if detectable
  const projects: ProjectRecord[] = [];
  const projectHeaderRegex = /(?:^|\n)\s*(?:projects|academic projects|key projects|personal projects|portfolio projects)[:\s]*/i;
  const projectHeaderMatch = text.match(projectHeaderRegex);

  if (projectHeaderMatch && projectHeaderMatch.index !== undefined) {
    const afterHeader = text.slice(projectHeaderMatch.index + projectHeaderMatch[0].length);
    // Find where the next major section begins
    const nextSectionRegex = /(?:^|\n)\s*(?:experience|work experience|internships|education|certifications|licenses & certifications|certificates|skills|technical skills|achievements|publications|interests)[:\s]*/i;
    const nextMatch = afterHeader.match(nextSectionRegex);
    const projectBlock = nextMatch && nextMatch.index !== undefined ? afterHeader.slice(0, nextMatch.index) : afterHeader.slice(0, 3000);

    // Split projects by bullet points, numbers, or double newlines
    const rawProjectItems = projectBlock
      .split(/(?:\n\s*\n|\n\s*(?=[0-9]+[\.\)]|[\u2022\*\-–—]\s+[A-Za-z]))/)
      .map((p) => p.trim())
      .filter((p) => p.length > 20);

    for (const rawProj of rawProjectItems.slice(0, 8)) {
      const projLines = rawProj.split('\n').map((l) => l.trim()).filter(Boolean);
      if (projLines.length > 0) {
        const rawTitle = projLines[0].replace(/^[0-9]+[\.\)]\s*|^[\u2022\*\-–—]\s*/, '').trim();
        const desc = projLines.slice(1).join(' ').trim() || rawTitle;

        // Try to identify technologies in project text
        const projTech = skills.filter((sk) => {
          const esc = sk.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          return new RegExp(`(^|[^a-zA-Z0-9#+])${esc}([^a-zA-Z0-9#+]|$)`, 'i').test(rawProj);
        });

        // GitHub or live link
        const ghMatch = rawProj.match(/https?:\/\/(?:www\.)?github\.com\/[^\s\)]+/i);
        const liveMatch = rawProj.match(/https?:\/\/(?!github\.com)[a-zA-Z0-9\-\.]+\.[a-z]{2,}(?:\/[^\s\)]*)?/i);

        projects.push({
          title: rawTitle.length > 80 ? rawTitle.slice(0, 77) + '...' : rawTitle,
          description: desc,
          technologies: projTech.length > 0 ? projTech : skills.slice(0, 2),
          functionality: desc.slice(0, 150),
          githubUrl: ghMatch ? ghMatch[0] : undefined,
          liveUrl: liveMatch ? liveMatch[0] : undefined,
        });
      }
    }
  }

  // Fallback if no projects parsed
  if (projects.length === 0) {
    projects.push({
      title: 'Practical Technical Project',
      description: 'Applied technical implementation demonstrating problem solving and domain knowledge.',
      technologies: skills.slice(0, 3),
      functionality: 'Technical project execution aligned with domain coursework.',
    });
  }

  // 7. Work Experience
  const workExperience: ExperienceRecord[] = [];
  if (lowerText.includes('intern') || lowerText.includes('work experience')) {
    workExperience.push({
      role: 'Internship / Practical Experience',
      organization: 'Industry / Academic Organization',
      highlights: ['Contributed to engineering tasks, problem solving, and domain projects.'],
    });
  }

  // 8. Certifications - extract only actual certifications without inventing fake entries
  const certifications: (string | CertificationRecord)[] = [];
  const certHeaderRegex = /(?:^|\n)\s*(?:certifications|licenses & certifications|certificates|accreditations)[:\s]*/i;
  const certHeaderMatch = text.match(certHeaderRegex);

  if (certHeaderMatch && certHeaderMatch.index !== undefined) {
    const afterCert = text.slice(certHeaderMatch.index + certHeaderMatch[0].length);
    const nextSectionRegex = /(?:^|\n)\s*(?:experience|education|projects|skills|achievements|publications|interests)[:\s]*/i;
    const nextMatch = afterCert.match(nextSectionRegex);
    const certBlock = nextMatch && nextMatch.index !== undefined ? afterCert.slice(0, nextMatch.index) : afterCert.slice(0, 1500);

    const certLines = certBlock
      .split('\n')
      .map((l) => l.trim().replace(/^[\u2022\*\-–—0-9\.\)]\s*/, ''))
      .filter((l) => l.length > 3 && l.length < 150 && !l.toLowerCase().includes('certification') && !l.toLowerCase().startsWith('credential id:'));

    for (const line of certLines.slice(0, 8)) {
      let name = line;
      let issuer: string | undefined;

      const issuerMatch = line.match(/(?:by|from|issued by|[-–|])\s*([A-Za-z0-9\s&]+(?:\([0-9]+\))?)$/i);
      if (issuerMatch && issuerMatch[1].trim().length < 40) {
        issuer = issuerMatch[1].trim();
        name = line.replace(issuerMatch[0], '').trim();
      }

      certifications.push({
        name: name || line,
        issuer,
      });
    }
  }

  return {
    candidateName,
    cgpa,
    engineeringBranch,
    skills,
    education,
    projects,
    workExperience,
    certifications,
    summary: `Extracted profile for ${candidateName} (${engineeringBranch}) with proficiency in ${skills.slice(0, 4).join(', ')}.`,
  };
}

export function heuristicJobMatch(
  resumeText: string,
  jobDescription: string,
  company = '',
  role = '',
  resumeFileName = 'Resume.pdf'
): PlacementAnalysisResult {
  const COMMON_SKILLS = [
    'Python', 'Java', 'C++', 'C', 'JavaScript', 'TypeScript', 'React', 'Node.js',
    'Express', 'HTML', 'CSS', 'SQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis',
    'AWS', 'Docker', 'Kubernetes', 'Git', 'Linux', 'Machine Learning', 'Deep Learning',
    'Data Structures & Algorithms', 'DSA', 'REST APIs', 'GraphQL', 'Tailwind CSS',
    'Django', 'Flask', 'Spring Boot', 'Next.js', 'Pandas', 'NumPy', 'TensorFlow',
    'PyTorch', 'Data Analysis', 'Object-Oriented Programming', 'System Design'
  ];

  const jdSkills = new Set<string>();
  const resumeSkills = new Set<string>();

  for (const skill of COMMON_SKILLS) {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-zA-Z0-9#+])${escaped}([^a-zA-Z0-9#+]|$)`, 'i');
    if (regex.test(jobDescription)) {
      jdSkills.add(skill === 'DSA' ? 'Data Structures & Algorithms' : skill);
    }
    if (regex.test(resumeText)) {
      resumeSkills.add(skill === 'DSA' ? 'Data Structures & Algorithms' : skill);
    }
  }

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const s of jdSkills) {
    if (resumeSkills.has(s)) {
      matchedSkills.push(s);
    } else {
      missingSkills.push(s);
    }
  }

  if (matchedSkills.length === 0 && resumeSkills.size > 0) {
    matchedSkills.push(...Array.from(resumeSkills).slice(0, 3));
  }
  if (missingSkills.length === 0) {
    missingSkills.push('System Architecture', 'Production Deployment');
  }

  const totalRequired = matchedSkills.length + missingSkills.length;
  const matchRatio = totalRequired > 0 ? matchedSkills.length / totalRequired : 0.7;
  const overallMatchScore = Math.min(95, Math.max(45, Math.round(matchRatio * 100)));
  const skillsMatchScore = Math.min(95, Math.max(40, Math.round(matchRatio * 90 + 5)));

  const raw = {
    overallMatchScore,
    skillsMatchScore,
    matchedSkills,
    missingSkills,
    jobRequirements: Array.from(jdSkills).slice(0, 5),
    keyStrengths: [
      `Solid foundation in ${matchedSkills.slice(0, 2).join(' and ') || 'core software fundamentals'} matching role requirements.`,
      `Applied engineering and project experience substantiated in candidate resume.`
    ],
    importantSkillGaps: missingSkills.slice(0, 3),
    summaryHeadline: `${overallMatchScore}% Alignment with ${role || 'Target Role'} at ${company || 'Campus Placement'}`,
    summaryText: `Candidate profile matches ${matchedSkills.length} key competencies for ${company || 'target placement'} with ${missingSkills.length} prioritized skill area(s) to prepare.`
  };

  return normalizeJobMatchResult(raw, company, role, resumeFileName);
}

export async function parseResumeWithGemini(resumeText: string): Promise<ResumeAiAnalysis> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is not configured.');
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const systemInstruction = `You are a high-precision, zero-hallucination resume parser built for university campus placement engineering audits.
Analyze the provided resume text and extract candidate information strictly into structured JSON.

CRITICAL PARSING RULES:
1. ZERO HALLUCINATION: ONLY extract information present in the resume text. Do NOT invent, assume, or fabricate any detail.
2. ENGINEERING BRANCH / SPECIALIZATION:
   - Identify the candidate's engineering branch/degree specialization STRICTLY from their education or degree section (e.g., "Mechanical Engineering", "Civil Engineering", "Electronics & Communication Engineering", "Electrical & Electronics Engineering", "Computer Science & Engineering", "Information Technology", "Artificial Intelligence & Machine Learning", "Chemical Engineering", "Biotechnology", etc.).
   - NEVER assume or default to "Computer Science" just because programming languages (like Python or C++) or software projects appear on the resume. Many mechanical, civil, and electrical students code.
   - If the branch is NOT explicitly stated in their education/degree, return "Not specified".
3. CANDIDATE NAME & CGPA:
   - Extract the candidate's actual name from the top of the resume. If absent, "Not specified".
   - Extract CGPA, GPA, or percentage aggregate (e.g. "8.85 / 10", "3.9 / 4.0", "84%"). If absent, "Not specified".
4. EXTRACT ALL PROJECTS:
   - Do NOT stop after 1 or 2 projects. Extract EVERY project listed in the resume.
   - For each project, extract:
     * title: Official project name.
     * description: Complete summary of what the project does.
     * technologies: Array of tools, frameworks, hardware, or languages used in this project.
     * functionality: What problem it solves or key features implemented.
     * contribution: Candidate's personal role, contribution, or architecture decisions.
     * achievements: Quantitative metrics, performance speedups, user counts, competition awards, or paper publications.
     * githubUrl & liveUrl: If valid URLs or links appear in the project text.
5. CERTIFICATIONS:
   - Extract ALL formal certifications, licenses, and professional accreditations.
   - Distinguish real certifications from standard academic coursework or extracurricular clubs.
   - For each certification, extract:
     * name: Full certification title (e.g. "AWS Certified Solutions Architect - Associate", "Certified SolidWorks Associate").
     * issuer: Issuing organization or platform (e.g. "Amazon Web Services", "Coursera", "NPTEL", "Cisco", "Google Cloud", "Dassault Systèmes").
     * date: Date or validity period if mentioned.
     * credentialId: Credential ID or license number if present.
     * credentialUrl: Verification URL if present.
6. WORK EXPERIENCE & INTERNSHIPS:
   - Extract all professional roles, internships, or apprentice positions with company name, duration, and bullet points.
7. SUMMARY:
   - Concise 1-2 sentence factual overview of the candidate's qualifications based only on extracted content.`;

  const prompt = `Extract structured candidate resume data from this text strictly:\n\n=== RESUME TEXT START ===\n${resumeText}\n=== RESUME TEXT END ===`;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      candidateName: { type: Type.STRING },
      cgpa: { type: Type.STRING },
      engineeringBranch: {
        type: Type.STRING,
        description: 'Candidate degree branch or major (e.g. Mechanical Engineering, Civil Engineering, ECE, EEE, Computer Science, AI/ML). "Not specified" if absent.',
      },
      skills: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
      },
      education: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            degree: { type: Type.STRING },
            institution: { type: Type.STRING },
            branch: { type: Type.STRING },
            year: { type: Type.STRING },
            details: { type: Type.STRING },
          },
          required: ['degree', 'institution'],
        },
      },
      projects: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            technologies: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            functionality: { type: Type.STRING },
            contribution: { type: Type.STRING },
            achievements: { type: Type.STRING },
            githubUrl: { type: Type.STRING },
            liveUrl: { type: Type.STRING },
          },
          required: ['title', 'description'],
        },
      },
      workExperience: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            role: { type: Type.STRING },
            organization: { type: Type.STRING },
            duration: { type: Type.STRING },
            highlights: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['role', 'organization'],
        },
      },
      certifications: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            issuer: { type: Type.STRING },
            date: { type: Type.STRING },
            credentialId: { type: Type.STRING },
            credentialUrl: { type: Type.STRING },
          },
          required: ['name'],
        },
      },
      achievements: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
      },
      summary: { type: Type.STRING },
    },
    required: ['candidateName', 'skills', 'education', 'cgpa', 'projects', 'workExperience', 'certifications'],
  };

  // Primary model gemini-3.8-flash with gemini-3.1-flash-lite fallback
  const MODELS_TO_TRY = ['gemini-3.8-flash', 'gemini-3.1-flash-lite'];

  const executeGeneration = async () => {
    let lastError: any = null;

    for (const model of MODELS_TO_TRY) {
      try {
        console.log(`[Gemini Resume Parse] Generating analysis with ${model}...`);
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema,
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.LOW,
            },
          },
        });

        const rawText = response.text;
        if (!rawText || rawText.trim() === '') {
          throw new Error('Gemini returned an empty response.');
        }

        let cleaned = rawText.trim();
        if (cleaned.startsWith('```json')) {
          cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
        } else if (cleaned.startsWith('```')) {
          cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
        }

        let parsed: any;
        try {
          parsed = JSON.parse(cleaned);
        } catch (jsonErr) {
          console.warn('[Gemini Resume Parse] Failed to parse JSON:', jsonErr);
          throw new Error('Invalid JSON received from AI model.');
        }

        return normalizeAnalysisResult(parsed);
      } catch (err: any) {
        lastError = err;
        console.warn(`[Gemini Resume Parse] Model ${model} failed:`, err?.message || err);
      }
    }

    throw lastError || new Error('Gemini models failed to parse resume.');
  };

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(new Error('Resume analysis request timed out after 50 seconds.'));
    }, 50000);
  });

  try {
    return await Promise.race([executeGeneration(), timeoutPromise]);
  } catch (err: any) {
    console.warn('[Gemini Resume Parse] Gemini generation failed/timed out, using heuristic parser fallback:', err?.message || err);
    return heuristicParseResume(resumeText);
  }
}

export async function matchResumeToJobDescriptionWithGemini(
  resumeText: string,
  jobDescription: string,
  company = '',
  role = '',
  resumeFileName = 'Resume.pdf'
): Promise<PlacementAnalysisResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is not configured.');
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const systemInstruction = `You are an expert college placement evaluator and ATS technical recruiter.
Compare the candidate's extracted resume text against the target job description with rigorous, factual precision in ONE comprehensive comparison.

CRITICAL EVALUATION RULES:
1. overallMatchScore (0-100) & skillsMatchScore (0-100):
   - Calculate realistically based on the genuine overlap between the candidate's resume and the job description requirements.
   - Do NOT invent fake or arbitrary scores.
2. matchedSkills:
   - Include only technologies, tools, languages, and competencies supported by clear evidence in the candidate's resume (coursework, projects, tools, experience) that match or closely relate to the JD.
   - Do NOT invent candidate skills.
3. missingSkills:
   - List key required or preferred skills from the job description that the candidate does NOT have in their resume.
4. jobRequirements:
   - Extract the actual core qualifications and requirements from the job description.
   - Do NOT invent requirements not stated or directly implied in the JD.
5. keyStrengths:
   - 2 to 4 concrete candidate strengths supported by real resume evidence relevant to this role.
6. importantSkillGaps:
   - 2 to 4 critical skill gaps the candidate should bridge to qualify for this job.
7. Return strictly structured JSON matching the provided schema.`;

  const prompt = `Evaluate candidate placement readiness in a single comprehensive comparison:

=== CANDIDATE RESUME TEXT ===
${resumeText}
=== END OF RESUME TEXT ===

=== TARGET COMPANY ===
${company || 'Campus Placement'}

=== TARGET JOB ROLE ===
${role || 'Software Engineering / Campus Graduate'}

=== TARGET JOB DESCRIPTION ===
${jobDescription}
=== END OF JOB DESCRIPTION ===`;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      overallMatchScore: {
        type: Type.INTEGER,
        description: 'Overall fit score from 0 to 100 based on actual resume fit for the job description.',
      },
      skillsMatchScore: {
        type: Type.INTEGER,
        description: 'Skills match score from 0 to 100 comparing candidate technical skills against JD requirements.',
      },
      matchedSkills: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: 'Skills present in resume that match the job description requirements.',
      },
      missingSkills: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: 'Skills required in the job description that are missing from the resume.',
      },
      jobRequirements: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: 'Core job requirements and qualifications from the job description.',
      },
      keyStrengths: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: 'Key candidate strengths based on real evidence in the resume.',
      },
      importantSkillGaps: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: 'Important skill gaps the candidate should bridge.',
      },
      summaryHeadline: {
        type: Type.STRING,
        description: '1-sentence headline describing candidate placement alignment.',
      },
      summaryText: {
        type: Type.STRING,
        description: '2-3 sentence overview of match details, strengths, and areas to improve.',
      },
    },
    required: [
      'overallMatchScore',
      'skillsMatchScore',
      'matchedSkills',
      'missingSkills',
      'jobRequirements',
      'keyStrengths',
      'importantSkillGaps',
    ],
  };

  // Primary model gemini-3.8-flash with gemini-3.1-flash-lite fallback
  const MODELS_TO_TRY = ['gemini-3.8-flash', 'gemini-3.1-flash-lite'];

  const executeGeneration = async () => {
    let lastError: any = null;

    for (const model of MODELS_TO_TRY) {
      try {
        console.log(`[Gemini Job Match] Generating match with ${model}...`);
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema,
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.LOW,
            },
          },
        });

        const rawText = response.text;
        if (!rawText || rawText.trim() === '') {
          throw new Error('Gemini returned an empty response.');
        }

        let cleaned = rawText.trim();
        if (cleaned.startsWith('```json')) {
          cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
        } else if (cleaned.startsWith('```')) {
          cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
        }

        let parsed: any;
        try {
          parsed = JSON.parse(cleaned);
        } catch (jsonErr) {
          console.warn('[Gemini Job Match] Failed to parse JSON:', jsonErr);
          throw new Error('Invalid JSON received from AI model.');
        }

        return normalizeJobMatchResult(parsed, company, role, resumeFileName);
      } catch (err: any) {
        lastError = err;
        console.warn(`[Gemini Job Match] Model ${model} failed:`, err?.message || err);
      }
    }

    throw lastError || new Error('Gemini models failed for job matching.');
  };

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(new Error('Job matching request timed out after 50 seconds.'));
    }, 50000);
  });

  try {
    return await Promise.race([executeGeneration(), timeoutPromise]);
  } catch (err: any) {
    console.warn('[Gemini Job Match] Gemini generation failed/timed out, using heuristic match fallback:', err?.message || err);
    return heuristicJobMatch(resumeText, jobDescription, company, role, resumeFileName);
  }
}

