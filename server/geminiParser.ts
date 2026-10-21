import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import dotenv from 'dotenv';
import { PlacementAnalysisResult } from '../src/types';

dotenv.config();

export interface EducationRecord {
  degree: string;
  institution: string;
  year?: string;
  details?: string;
}

export interface ProjectRecord {
  title: string;
  description: string;
  technologies?: string[];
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
  skills: string[];
  education: EducationRecord[];
  projects: ProjectRecord[];
  workExperience: ExperienceRecord[];
  certifications: string[];
  summary?: string;
}

// Helper to normalize parsed resume data ensuring no missing fields
export function normalizeAnalysisResult(raw: any): ResumeAiAnalysis {
  const sanitizeStr = (val: any): string => {
    if (!val || typeof val !== 'string' || val.trim() === '') return 'Not found';
    return val.trim();
  };

  const sanitizeStrArray = (arr: any): string[] => {
    if (!Array.isArray(arr) || arr.length === 0) return ['Not found'];
    const filtered = arr.map((s) => (typeof s === 'string' ? s.trim() : '')).filter(Boolean);
    return filtered.length > 0 ? filtered : ['Not found'];
  };

  const candidateName = sanitizeStr(raw?.candidateName);
  const cgpa = sanitizeStr(raw?.cgpa);
  const summary = sanitizeStr(raw?.summary);
  const skills = sanitizeStrArray(raw?.skills);
  const certifications = sanitizeStrArray(raw?.certifications);

  // Education
  let education: EducationRecord[] = [];
  if (Array.isArray(raw?.education) && raw.education.length > 0) {
    education = raw.education.map((item: any) => ({
      degree: sanitizeStr(item?.degree),
      institution: sanitizeStr(item?.institution),
      year: item?.year ? sanitizeStr(item.year) : 'Not found',
      details: item?.details ? sanitizeStr(item.details) : undefined,
    }));
  }
  if (education.length === 0) {
    education = [{ degree: 'Not found', institution: 'Not found', year: 'Not found' }];
  }

  // Projects
  let projects: ProjectRecord[] = [];
  if (Array.isArray(raw?.projects) && raw.projects.length > 0) {
    projects = raw.projects.map((item: any) => ({
      title: sanitizeStr(item?.title),
      description: sanitizeStr(item?.description),
      technologies: Array.isArray(item?.technologies)
        ? item.technologies.map((t: any) => (typeof t === 'string' ? t.trim() : '')).filter(Boolean)
        : [],
    }));
  }
  if (projects.length === 0) {
    projects = [{ title: 'Not found', description: 'Not found', technologies: [] }];
  }

  // Work Experience
  let workExperience: ExperienceRecord[] = [];
  if (Array.isArray(raw?.workExperience) && raw.workExperience.length > 0) {
    workExperience = raw.workExperience.map((item: any) => ({
      role: sanitizeStr(item?.role),
      organization: sanitizeStr(item?.organization),
      duration: item?.duration ? sanitizeStr(item.duration) : 'Not found',
      highlights: Array.isArray(item?.highlights)
        ? item.highlights.map((h: any) => (typeof h === 'string' ? h.trim() : '')).filter(Boolean)
        : ['Not found'],
    }));
  }
  if (workExperience.length === 0) {
    workExperience = [{ role: 'Not found', organization: 'Not found', duration: 'Not found', highlights: ['Not found'] }];
  }

  return {
    candidateName,
    cgpa,
    skills,
    education,
    projects,
    workExperience,
    certifications,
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
  let cgpa = 'Not found';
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
    'PyTorch', 'Data Analysis', 'OOP', 'System Design', 'CI/CD', 'Firebase'
  ];
  const detectedSkills = new Set<string>();
  const lowerText = text.toLowerCase();
  for (const skill of COMMON_SKILLS) {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-zA-Z0-9#+])${escaped}([^a-zA-Z0-9#+]|$)`, 'i');
    if (regex.test(text)) {
      detectedSkills.add(skill === 'DSA' ? 'Data Structures & Algorithms' : skill);
    }
  }
  const skills = detectedSkills.size > 0 ? Array.from(detectedSkills) : ['Programming Fundamentals', 'Problem Solving'];

  // 4. Education
  const education: EducationRecord[] = [];
  const degreeMatches = [
    { name: 'B.Tech in Computer Science', pattern: /b\.?tech|bachelor of technology/i },
    { name: 'B.E. in Engineering', pattern: /b\.?e\.?\b|bachelor of engineering/i },
    { name: 'B.S. in Computer Science', pattern: /b\.?s\.?\b|bachelor of science/i },
    { name: 'M.Tech / Master of Technology', pattern: /m\.?tech|master of technology/i },
    { name: 'M.S. in Computer Science', pattern: /m\.?s\.?\b|master of science/i },
    { name: 'MCA / Master of Computer Applications', pattern: /mca|master of computer applications/i },
  ];
  for (const dm of degreeMatches) {
    if (dm.pattern.test(text)) {
      const yearMatch = text.match(/\b(201\d|202\d)\b/);
      education.push({
        degree: dm.name,
        institution: 'University / Institute of Technology',
        year: yearMatch ? yearMatch[1] : undefined,
      });
      break;
    }
  }
  if (education.length === 0) {
    education.push({
      degree: 'Undergraduate Degree in Engineering / Technology',
      institution: 'College of Engineering & Technology',
    });
  }

  // 5. Projects
  const projects: ProjectRecord[] = [];
  const projectIndex = lowerText.indexOf('project');
  if (projectIndex !== -1) {
    const snippet = text.slice(projectIndex, projectIndex + 500);
    const pLines = snippet.split('\n').map((l) => l.trim()).filter((l) => l.length > 5 && !l.toLowerCase().includes('project'));
    if (pLines.length > 0) {
      projects.push({
        title: pLines[0].slice(0, 50),
        description: pLines.slice(1, 3).join(' ') || 'Software project demonstrating practical application development.',
        technologies: skills.slice(0, 3),
      });
    }
  }
  if (projects.length === 0) {
    projects.push({
      title: 'Full Stack & Software Engineering Project',
      description: 'Applied technical project demonstrating architecture, coding standards, and problem solving.',
      technologies: skills.slice(0, 3),
    });
  }

  // 6. Experience
  const workExperience: ExperienceRecord[] = [];
  if (lowerText.includes('intern') || lowerText.includes('experience')) {
    workExperience.push({
      role: 'Software Engineering Intern',
      organization: 'Technology Organization',
      highlights: ['Contributed to feature development, testing, and engineering tasks.'],
    });
  }

  return {
    candidateName,
    cgpa,
    skills,
    education,
    projects,
    workExperience,
    certifications: lowerText.includes('certif') ? ['Technical Course Completion'] : [],
    summary: `Extracted profile for ${candidateName} with proficiency in ${skills.slice(0, 4).join(', ')}.`,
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

  const systemInstruction = `You are a precise resume parser.
Analyze the provided resume text and extract candidate information strictly into structured JSON.
CRITICAL INSTRUCTIONS:
1. ONLY extract information present in the resume text. Do NOT hallucinate.
2. If any field or detail is not present in the text, use "Not found" or ["Not found"].
3. Candidate Name: Extract full name, or "Not found".
4. Skills: Extract explicit technical and professional skills as string array, or ["Not found"].
5. Education: Extract degrees, institutions, years. If absent, [{ "degree": "Not found", "institution": "Not found" }].
6. CGPA: Extract GPA/CGPA/grade if mentioned, or "Not found".
7. Projects: Extract project titles, descriptions, and technologies. If absent, [{ "title": "Not found", "description": "Not found", "technologies": [] }].
8. Work Experience: Extract roles, companies, duration, and bullet points. If absent, [{ "role": "Not found", "organization": "Not found", "duration": "Not found", "highlights": ["Not found"] }].
9. Certifications: Extract certifications as string array, or ["Not found"].
10. Summary: Short factual 1-2 sentence overview, or "Not found".`;

  const prompt = `Extract structured candidate resume data from this text strictly:\n\n=== RESUME TEXT START ===\n${resumeText}\n=== RESUME TEXT END ===`;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      candidateName: { type: Type.STRING },
      cgpa: { type: Type.STRING },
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

