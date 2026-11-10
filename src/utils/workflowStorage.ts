/**
 * Safe local storage persistence for PlaceMentor AI PRO active resume and job matching workflow.
 * Manages namespaced persistence per authenticated user for:
 * - pm_active_resume_meta
 * - pm_active_extracted_text
 * - pm_active_company
 * - pm_active_role
 * - pm_active_jd
 * - pm_active_ai_analysis
 * - pm_active_match_result
 */

import {
  UploadedFileMeta,
  ResumeAiAnalysis,
  PlacementAnalysisResult
} from '../types';

export const WORKFLOW_STORAGE_KEYS = {
  RESUME_META: 'pm_active_resume_meta',
  EXTRACTED_TEXT: 'pm_active_extracted_text',
  COMPANY: 'pm_active_company',
  ROLE: 'pm_active_role',
  JD: 'pm_active_jd',
  AI_ANALYSIS: 'pm_active_ai_analysis',
  MATCH_RESULT: 'pm_active_match_result'
} as const;

export interface ActiveWorkflowState {
  uploadedFile: UploadedFileMeta | null;
  extractedText: string;
  company: string;
  role: string;
  jobDescription: string;
  aiAnalysis: ResumeAiAnalysis | null;
  result: PlacementAnalysisResult | null;
}

/**
 * Returns a namespaced key if userId is provided, ensuring separation between user profiles
 */
export function getWorkflowStorageKey(baseKey: string, userId?: string | null): string {
  if (!userId || typeof userId !== 'string' || !userId.trim()) {
    return baseKey;
  }
  return `${baseKey}_${userId.trim()}`;
}

/**
 * Safely saves the active workflow data to localStorage, namespaced by user ID.
 * Protects against quota exceeded errors, circular references, and avoids storing temporary blob URLs.
 */
export function saveActiveWorkflowData(
  userId: string | undefined | null,
  data: Partial<ActiveWorkflowState>
): void {
  try {
    const kMeta = getWorkflowStorageKey(WORKFLOW_STORAGE_KEYS.RESUME_META, userId);
    const kText = getWorkflowStorageKey(WORKFLOW_STORAGE_KEYS.EXTRACTED_TEXT, userId);
    const kCompany = getWorkflowStorageKey(WORKFLOW_STORAGE_KEYS.COMPANY, userId);
    const kRole = getWorkflowStorageKey(WORKFLOW_STORAGE_KEYS.ROLE, userId);
    const kJd = getWorkflowStorageKey(WORKFLOW_STORAGE_KEYS.JD, userId);
    const kAi = getWorkflowStorageKey(WORKFLOW_STORAGE_KEYS.AI_ANALYSIS, userId);
    const kResult = getWorkflowStorageKey(WORKFLOW_STORAGE_KEYS.MATCH_RESULT, userId);

    // 1. Resume Metadata (omit previewUrl as blob URLs cannot be restored after refresh)
    if (data.uploadedFile) {
      const safeMeta: UploadedFileMeta = {
        name: data.uploadedFile.name,
        size: data.uploadedFile.size,
        type: data.uploadedFile.type,
        lastModified: data.uploadedFile.lastModified,
        pageCount: data.uploadedFile.pageCount,
        extractedText: data.uploadedFile.extractedText
      };
      localStorage.setItem(kMeta, JSON.stringify(safeMeta));
    } else if (data.uploadedFile === null) {
      localStorage.removeItem(kMeta);
    }

    // 2. Extracted Resume Text
    if (data.extractedText !== undefined) {
      if (data.extractedText) {
        localStorage.setItem(kText, data.extractedText);
      } else {
        localStorage.removeItem(kText);
      }
    }

    // 3. Target Company
    if (data.company !== undefined) {
      if (data.company) {
        localStorage.setItem(kCompany, data.company);
      } else {
        localStorage.removeItem(kCompany);
      }
    }

    // 4. Target Role
    if (data.role !== undefined) {
      if (data.role) {
        localStorage.setItem(kRole, data.role);
      } else {
        localStorage.removeItem(kRole);
      }
    }

    // 5. Job Description
    if (data.jobDescription !== undefined) {
      if (data.jobDescription) {
        localStorage.setItem(kJd, data.jobDescription);
      } else {
        localStorage.removeItem(kJd);
      }
    }

    // 6. AI Resume Analysis
    if (data.aiAnalysis) {
      localStorage.setItem(kAi, JSON.stringify(data.aiAnalysis));
    } else if (data.aiAnalysis === null) {
      localStorage.removeItem(kAi);
    }

    // 7. Job Match Result
    if (data.result) {
      localStorage.setItem(kResult, JSON.stringify(data.result));
    } else if (data.result === null) {
      localStorage.removeItem(kResult);
    }
  } catch (err) {
    console.warn('[WorkflowStorage] Error saving active workflow data:', err);
  }
}

/**
 * Safely restores the active workflow data from localStorage.
 * Validates data types to prevent runtime errors from corrupt or outdated storage.
 */
export function loadActiveWorkflowData(userId?: string | null): ActiveWorkflowState {
  const fallbackState: ActiveWorkflowState = {
    uploadedFile: null,
    extractedText: '',
    company: '',
    role: '',
    jobDescription: '',
    aiAnalysis: null,
    result: null
  };

  try {
    const kMeta = getWorkflowStorageKey(WORKFLOW_STORAGE_KEYS.RESUME_META, userId);
    const kText = getWorkflowStorageKey(WORKFLOW_STORAGE_KEYS.EXTRACTED_TEXT, userId);
    const kCompany = getWorkflowStorageKey(WORKFLOW_STORAGE_KEYS.COMPANY, userId);
    const kRole = getWorkflowStorageKey(WORKFLOW_STORAGE_KEYS.ROLE, userId);
    const kJd = getWorkflowStorageKey(WORKFLOW_STORAGE_KEYS.JD, userId);
    const kAi = getWorkflowStorageKey(WORKFLOW_STORAGE_KEYS.AI_ANALYSIS, userId);
    const kResult = getWorkflowStorageKey(WORKFLOW_STORAGE_KEYS.MATCH_RESULT, userId);

    // 1. Resume metadata
    let uploadedFile: UploadedFileMeta | null = null;
    const rawMeta = localStorage.getItem(kMeta);
    if (rawMeta) {
      try {
        const parsed = JSON.parse(rawMeta);
        if (parsed && typeof parsed === 'object' && typeof parsed.name === 'string' && typeof parsed.size === 'number') {
          uploadedFile = {
            name: parsed.name,
            size: parsed.size,
            type: parsed.type || 'application/pdf',
            lastModified: typeof parsed.lastModified === 'number' ? parsed.lastModified : undefined,
            pageCount: typeof parsed.pageCount === 'number' ? parsed.pageCount : undefined,
            extractedText: typeof parsed.extractedText === 'string' ? parsed.extractedText : undefined
          };
        }
      } catch (e) {
        console.warn('[WorkflowStorage] Malformed resume metadata:', e);
      }
    }

    // 2. Extracted text
    const extractedText = localStorage.getItem(kText) || (uploadedFile?.extractedText ?? '');

    // 3. Target company
    const company = localStorage.getItem(kCompany) || '';

    // 4. Target role
    const role = localStorage.getItem(kRole) || '';

    // 5. Job description
    const jobDescription = localStorage.getItem(kJd) || '';

    // 6. AI Resume Analysis
    let aiAnalysis: ResumeAiAnalysis | null = null;
    const rawAi = localStorage.getItem(kAi);
    if (rawAi) {
      try {
        const parsed = JSON.parse(rawAi);
        if (parsed && typeof parsed === 'object' && (Array.isArray(parsed.skills) || typeof parsed.candidateName === 'string')) {
          aiAnalysis = parsed;
        }
      } catch (e) {
        console.warn('[WorkflowStorage] Malformed AI resume analysis:', e);
      }
    }

    // 7. Job Match Result
    let result: PlacementAnalysisResult | null = null;
    const rawResult = localStorage.getItem(kResult);
    if (rawResult) {
      try {
        const parsed = JSON.parse(rawResult);
        if (parsed && typeof parsed === 'object' && typeof parsed.overallScore === 'number' && typeof parsed.matchStatus === 'string') {
          result = parsed;
        }
      } catch (e) {
        console.warn('[WorkflowStorage] Malformed placement analysis result:', e);
      }
    }

    return {
      uploadedFile,
      extractedText,
      company,
      role,
      jobDescription,
      aiAnalysis,
      result
    };
  } catch (err) {
    console.warn('[WorkflowStorage] Error loading active workflow data:', err);
    return fallbackState;
  }
}

/**
 * Clears the active workflow data for the specified user.
 * Leaves all other feature data intact (Practice Arena attempts, Copilot history, Voice AI sessions, Roadmap tasks).
 */
export function clearActiveWorkflowData(userId?: string | null): void {
  try {
    const kMeta = getWorkflowStorageKey(WORKFLOW_STORAGE_KEYS.RESUME_META, userId);
    const kText = getWorkflowStorageKey(WORKFLOW_STORAGE_KEYS.EXTRACTED_TEXT, userId);
    const kCompany = getWorkflowStorageKey(WORKFLOW_STORAGE_KEYS.COMPANY, userId);
    const kRole = getWorkflowStorageKey(WORKFLOW_STORAGE_KEYS.ROLE, userId);
    const kJd = getWorkflowStorageKey(WORKFLOW_STORAGE_KEYS.JD, userId);
    const kAi = getWorkflowStorageKey(WORKFLOW_STORAGE_KEYS.AI_ANALYSIS, userId);
    const kResult = getWorkflowStorageKey(WORKFLOW_STORAGE_KEYS.MATCH_RESULT, userId);

    localStorage.removeItem(kMeta);
    localStorage.removeItem(kText);
    localStorage.removeItem(kCompany);
    localStorage.removeItem(kRole);
    localStorage.removeItem(kJd);
    localStorage.removeItem(kAi);
    localStorage.removeItem(kResult);
  } catch (err) {
    console.warn('[WorkflowStorage] Error clearing active workflow data:', err);
  }
}
