import { GoogleGenAI, Type } from '@google/genai';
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
      period: 'Week 1: Core Foundation & Gaps',
      focus: `Address primary skill gaps (${missingSkillsList.slice(0, 2).join(', ') || 'Core concepts'})`,
      milestones: ['Deep dive into job description requirements', 'Build short proof-of-concept examples'],
    },
    {
      period: 'Week 2: Applied Projects',
      focus: 'Build or optimize projects aligned with role requirements',
      milestones: ['Implement end-to-end features', 'Push well-documented code to GitHub'],
    },
    {
      period: 'Week 3: Technical Problem Solving',
      focus: 'Data structures, algorithms & domain problem solving',
      milestones: ['Practice relevant coding problems', 'Review system design & core fundamentals'],
    },
    {
      period: 'Week 4: Mock Interviews & Pitch',
      focus: 'Behavioral prep & resume walkthrough',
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

  // Models: Primary gemini-3.7-flash, single fallback gemini-3.1-flash-lite
  const MODELS_TO_TRY = ['gemini-3.7-flash', 'gemini-3.1-flash-lite'];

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
          },
        });

        const rawText = response.text;
        if (!rawText || rawText.trim() === '') {
          throw new Error('Gemini returned an empty response.');
        }

        // Clean any potential markdown code blocks if returned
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
        // Continue to fallback model once
      }
    }

    throw lastError || new Error('Gemini is temporarily unavailable. Your resume text was extracted successfully.');
  };

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(new Error('Resume analysis request timed out after 25 seconds.'));
    }, 25000);
  });

  return Promise.race([executeGeneration(), timeoutPromise]);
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

  // Models: Primary gemini-3.7-flash, single fallback gemini-3.1-flash-lite
  const MODELS_TO_TRY = ['gemini-3.7-flash', 'gemini-3.1-flash-lite'];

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
        // Continue to fallback model once
      }
    }

    throw lastError || new Error('Gemini is temporarily unavailable for job matching.');
  };

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(new Error('Job matching request timed out after 25 seconds.'));
    }, 25000);
  });

  return Promise.race([executeGeneration(), timeoutPromise]);
}

