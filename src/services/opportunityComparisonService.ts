import {
  OpportunityInput,
  OpportunityComparisonResult,
  OpportunityComparisonMetric,
  PreparationEffortLevel,
  BranchEligibilityStatus,
  EducationRecord,
  ExperienceRecord
} from '../types';

// Normalized tech skill synonym lookup
const SKILL_SYNONYMS: Record<string, string[]> = {
  javascript: ['js', 'ecmascript', 'javascript/typescript', 'vanilla js'],
  typescript: ['ts', 'typescript/javascript'],
  python: ['python3', 'py'],
  java: ['core java', 'java 8', 'java 11', 'java 17'],
  'c++': ['cpp', 'c/c++'],
  c: ['c/c++'],
  react: ['react.js', 'reactjs'],
  angular: ['angular.js', 'angularjs', 'angular 2+'],
  vue: ['vue.js', 'vuejs'],
  'node.js': ['nodejs', 'node'],
  sql: ['rdbms', 'relational database', 'structured query language'],
  postgresql: ['postgres', 'psql'],
  mongodb: ['mongo', 'nosql'],
  docker: ['containerization', 'containers'],
  aws: ['amazon web services', 'cloud aws'],
  dsa: ['data structures', 'algorithms', 'data structures and algorithms'],
  git: ['github', 'version control', 'gitlab'],
  html: ['html5'],
  css: ['css3', 'tailwind', 'tailwind css'],
  rest: ['restful', 'rest api', 'api design'],
  'machine learning': ['ml', 'data science', 'ai/ml'],
  spring: ['spring boot', 'java spring']
};

// Transferable concepts lookup
const TRANSFERABLE_MAPPINGS: Record<string, string[]> = {
  'c++': ['java', 'c#', 'c'],
  java: ['c++', 'c#'],
  react: ['vue', 'angular', 'svelte'],
  vue: ['react', 'angular'],
  angular: ['react', 'vue'],
  postgresql: ['mysql', 'sql server', 'oracle', 'sql'],
  mysql: ['postgresql', 'sqlite', 'sql'],
  mongodb: ['dynamodb', 'cassandra', 'couchdb', 'nosql'],
  django: ['fastapi', 'flask', 'express.js'],
  express: ['nestjs', 'fastapi', 'spring boot'],
  aws: ['gcp', 'azure', 'google cloud'],
  gcp: ['aws', 'azure']
};

/**
 * Checks if candidate has a required skill, directly or via known synonym
 */
function isSkillMatched(required: string, candidateSkills: string[]): boolean {
  const normRequired = required.trim().toLowerCase();
  const normalizedCandidate = candidateSkills.map((s) => s.trim().toLowerCase());

  // Direct match or partial string match
  if (normalizedCandidate.includes(normRequired)) return true;

  // Synonyms check
  const synonyms = SKILL_SYNONYMS[normRequired] || [];
  for (const syn of synonyms) {
    if (normalizedCandidate.includes(syn)) return true;
  }

  // Reverse check: does candidate skill map to this required skill?
  for (const cand of normalizedCandidate) {
    const candSynonyms = SKILL_SYNONYMS[cand] || [];
    if (candSynonyms.includes(normRequired)) return true;
    if (cand.length >= 3 && normRequired.length >= 3) {
      if (cand.includes(normRequired) || normRequired.includes(cand)) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Identifies transferable skills based on conceptual overlap
 */
function findTransferableSkills(requiredSkill: string, candidateSkills: string[]): string | null {
  const normRequired = requiredSkill.trim().toLowerCase();
  const normalizedCandidate = candidateSkills.map((s) => s.trim().toLowerCase());

  const transferableRelatives = TRANSFERABLE_MAPPINGS[normRequired] || [];
  for (const relative of transferableRelatives) {
    const found = normalizedCandidate.find((c) => c.includes(relative) || relative.includes(c));
    if (found) {
      return `${found.toUpperCase()} → ${requiredSkill}`;
    }
  }

  return null;
}

/**
 * Evaluates branch eligibility strictly based on available degree/branch data.
 * Never infers eligibility from company name!
 */
function evaluateBranchEligibility(
  eligibleBranchesStr: string,
  candidateEducation?: EducationRecord[]
): { status: BranchEligibilityStatus; reason: string } {
  const criteria = eligibleBranchesStr?.trim().toLowerCase();

  if (!criteria || criteria === 'not specified' || criteria === 'none' || criteria === 'unknown') {
    return {
      status: 'Unknown',
      reason: 'Eligible branches were not specified in the opportunity details.'
    };
  }

  const candidateDegree = candidateEducation?.[0]?.degree?.trim() || '';
  const candidateDetails = candidateEducation?.[0]?.details?.trim() || '';
  const candidateCombined = `${candidateDegree} ${candidateDetails}`.toLowerCase();

  if (!candidateCombined) {
    return {
      status: 'Unknown',
      reason: 'Candidate degree or branch is not recorded on resume to verify against specified criteria.'
    };
  }

  // Universal eligibility phrases
  if (
    criteria.includes('all branches') ||
    criteria.includes('any branch') ||
    criteria.includes('open to all') ||
    criteria.includes('all engineering')
  ) {
    return {
      status: 'Eligible',
      reason: `Opportunity is open to all engineering disciplines. Candidate degree: ${candidateDegree || 'Engineering'}.`
    };
  }

  // Common branch tokens
  const branchKeywords: Record<string, string[]> = {
    cs: ['computer science', 'cse', 'cs', 'computing', 'software engineering', 'information technology', 'it'],
    it: ['information technology', 'it', 'computer science', 'cse'],
    ece: ['electronics', 'ece', 'telecommunication', 'electrical & electronics', 'eee'],
    mechanical: ['mechanical', 'mech'],
    civil: ['civil']
  };

  // Check if candidate matches any branch mentioned in criteria
  let criteriaMatchesCandidate = false;

  for (const [key, aliases] of Object.entries(branchKeywords)) {
    const isCriteriaMentioningBranch = aliases.some((alias) => criteria.includes(alias));
    const isCandidateInBranch = aliases.some((alias) => candidateCombined.includes(alias));

    if (isCriteriaMentioningBranch && isCandidateInBranch) {
      criteriaMatchesCandidate = true;
      break;
    }
  }

  if (criteriaMatchesCandidate) {
    return {
      status: 'Eligible',
      reason: `Candidate degree "${candidateDegree}" aligns with eligible branches (${eligibleBranchesStr}).`
    };
  }

  return {
    status: 'Not eligible',
    reason: `Candidate degree "${candidateDegree}" does not match specified eligible branches (${eligibleBranchesStr}).`
  };
}

/**
 * Calculates preparation effort level with clear, explicit rules
 */
function calculatePreparationEffort(
  missingCount: number,
  totalRequired: number,
  hasHighImpactGap: boolean
): { effort: PreparationEffortLevel; rationale: string } {
  if (missingCount <= 1 && totalRequired > 0) {
    return {
      effort: 'Low',
      rationale:
        'Rule: 0–1 missing skill. Strong stack overlap. Primary preparation focus is on revision, portfolio showcase, and mock interview practice.'
    };
  }

  if (missingCount <= 3) {
    return {
      effort: 'Medium',
      rationale:
        'Rule: 2–3 missing skills. Requires targeted preparation (approx. 2–3 weeks) to bridge specific frameworks or tools before technical screening.'
    };
  }

  return {
    effort: 'High',
    rationale:
      'Rule: 4+ missing skills or foundational gaps. Demands substantial study commitment to learn new frameworks, language paradigms, or system architecture.'
  };
}

/**
 * Compares two opportunities against candidate profile
 */
export function compareOpportunities(
  oppA: OpportunityInput,
  oppB: OpportunityInput,
  candidateSkills: string[] = [],
  candidateEducation?: EducationRecord[],
  candidateExperience?: ExperienceRecord[]
): OpportunityComparisonResult {
  // Analyze Opportunity A
  const matchedA: string[] = [];
  const missingA: { name: string; impact: 'High' | 'Medium' | 'Low'; reason?: string }[] = [];
  const transferableA: string[] = [];

  oppA.requiredSkills.forEach((skill, idx) => {
    if (isSkillMatched(skill, candidateSkills)) {
      matchedA.push(skill);
    } else {
      const trans = findTransferableSkills(skill, candidateSkills);
      if (trans) transferableA.push(trans);

      const impact = idx < 2 ? 'High' : idx < 4 ? 'Medium' : 'Low';
      missingA.push({
        name: skill,
        impact,
        reason: idx < 2 ? 'Core primary technical requirement' : 'Supporting tool / framework requirement'
      });
    }
  });

  const unknownFieldsA: string[] = [];
  if (!oppA.salary?.trim()) unknownFieldsA.push('Salary / Compensation not provided');
  if (!oppA.eligibleBranches?.trim()) unknownFieldsA.push('Eligible branches not specified');
  if (!oppA.location?.trim()) unknownFieldsA.push('Location / Work arrangement not specified');
  if (!oppA.experienceRequired?.trim()) unknownFieldsA.push('Experience requirement not specified');
  if (!oppA.jobDescription?.trim() || oppA.jobDescription.trim().length < 30) {
    unknownFieldsA.push('Detailed job description brief or missing');
  }

  const branchEvalA = evaluateBranchEligibility(oppA.eligibleBranches, candidateEducation);
  const effortEvalA = calculatePreparationEffort(
    missingA.length,
    oppA.requiredSkills.length,
    missingA.some((m) => m.impact === 'High')
  );

  const totalReqA = oppA.requiredSkills.length || 1;
  const fitScoreA = Math.round((matchedA.length / totalReqA) * 100);

  const metricA: OpportunityComparisonMetric = {
    matchedSkills: matchedA,
    missingSkills: missingA,
    transferableSkills: transferableA,
    branchEligibility: branchEvalA.status,
    branchReason: branchEvalA.reason,
    preparationEffort: effortEvalA.effort,
    effortRationale: effortEvalA.rationale,
    keyAttentionSkill: missingA[0]?.name || 'None (All required skills present in candidate profile)',
    unknownFields: unknownFieldsA,
    fitScoreEstimate: fitScoreA
  };

  // Analyze Opportunity B
  const matchedB: string[] = [];
  const missingB: { name: string; impact: 'High' | 'Medium' | 'Low'; reason?: string }[] = [];
  const transferableB: string[] = [];

  oppB.requiredSkills.forEach((skill, idx) => {
    if (isSkillMatched(skill, candidateSkills)) {
      matchedB.push(skill);
    } else {
      const trans = findTransferableSkills(skill, candidateSkills);
      if (trans) transferableB.push(trans);

      const impact = idx < 2 ? 'High' : idx < 4 ? 'Medium' : 'Low';
      missingB.push({
        name: skill,
        impact,
        reason: idx < 2 ? 'Core primary technical requirement' : 'Supporting tool / framework requirement'
      });
    }
  });

  const unknownFieldsB: string[] = [];
  if (!oppB.salary?.trim()) unknownFieldsB.push('Salary / Compensation not provided');
  if (!oppB.eligibleBranches?.trim()) unknownFieldsB.push('Eligible branches not specified');
  if (!oppB.location?.trim()) unknownFieldsB.push('Location / Work arrangement not specified');
  if (!oppB.experienceRequired?.trim()) unknownFieldsB.push('Experience requirement not specified');
  if (!oppB.jobDescription?.trim() || oppB.jobDescription.trim().length < 30) {
    unknownFieldsB.push('Detailed job description brief or missing');
  }

  const branchEvalB = evaluateBranchEligibility(oppB.eligibleBranches, candidateEducation);
  const effortEvalB = calculatePreparationEffort(
    missingB.length,
    oppB.requiredSkills.length,
    missingB.some((m) => m.impact === 'High')
  );

  const totalReqB = oppB.requiredSkills.length || 1;
  const fitScoreB = Math.round((matchedB.length / totalReqB) * 100);

  const metricB: OpportunityComparisonMetric = {
    matchedSkills: matchedB,
    missingSkills: missingB,
    transferableSkills: transferableB,
    branchEligibility: branchEvalB.status,
    branchReason: branchEvalB.reason,
    preparationEffort: effortEvalB.effort,
    effortRationale: effortEvalB.rationale,
    keyAttentionSkill: missingB[0]?.name || 'None (All required skills present in candidate profile)',
    unknownFields: unknownFieldsB,
    fitScoreEstimate: fitScoreB
  };

  // Balanced Recommendation & Trade-offs
  const missingDiff = Math.abs(missingA.length - missingB.length);
  const hasIncompleteA = unknownFieldsA.length >= 3;
  const hasIncompleteB = unknownFieldsB.length >= 3;

  let recommendationHeadline = '';
  let recommendationAnalysis = '';
  let isBalancedTradeoff = false;
  let recommendedOpportunity: 'A' | 'B' | undefined = undefined;
  const tradeoffs: string[] = [];

  // Tradeoff points
  if (missingA.length < missingB.length) {
    tradeoffs.push(
      `Opportunity A has lower technical friction (${missingA.length} missing skill${missingA.length === 1 ? '' : 's'} vs ${missingB.length} in B).`
    );
  } else if (missingB.length < missingA.length) {
    tradeoffs.push(
      `Opportunity B has lower technical friction (${missingB.length} missing skill${missingB.length === 1 ? '' : 's'} vs ${missingA.length} in A).`
    );
  } else {
    tradeoffs.push(
      `Both opportunities have an identical missing skill count (${missingA.length} missing skills each).`
    );
  }

  if (oppA.location && oppB.location && oppA.location !== oppB.location) {
    tradeoffs.push(`Location contrast: A offers "${oppA.location}" while B offers "${oppB.location}".`);
  }

  if (oppA.salary && oppB.salary) {
    tradeoffs.push(`Compensation: A specifies "${oppA.salary}" while B specifies "${oppB.salary}".`);
  } else if (oppA.salary && !oppB.salary) {
    tradeoffs.push(`Opportunity A provides published compensation (${oppA.salary}), whereas B did not specify compensation.`);
  } else if (!oppA.salary && oppB.salary) {
    tradeoffs.push(`Opportunity B provides published compensation (${oppB.salary}), whereas A did not specify compensation.`);
  }

  // Branch eligibility trade-off
  if (metricA.branchEligibility !== metricB.branchEligibility) {
    tradeoffs.push(
      `Branch Eligibility: A is rated "${metricA.branchEligibility}" while B is rated "${metricB.branchEligibility}".`
    );
  }

  // Determine recommendation
  if (hasIncompleteA || hasIncompleteB || missingDiff <= 1) {
    isBalancedTradeoff = true;
    recommendationHeadline = 'Balanced Trade-Off Between Opportunities';
    recommendationAnalysis = `Both options exhibit meaningful trade-offs for your current profile. ${
      missingA.length <= missingB.length
        ? `${oppA.company || 'Opportunity A'} (${oppA.role || 'Role A'}) demands slightly fewer additions to your tech stack, but ${oppB.company || 'Opportunity B'} may provide differing organizational scope or compensation.`
        : `${oppB.company || 'Opportunity B'} (${oppB.role || 'Role B'}) demands slightly fewer additions to your tech stack.`
    } Because crucial details (${[...new Set([...unknownFieldsA, ...unknownFieldsB])].slice(0, 2).join(', ')}) remain unspecified, neither opportunity is an outright winner. Evaluate based on your branch criteria and long-term career preferences.`;
  } else if (missingA.length < missingB.length) {
    recommendedOpportunity = 'A';
    recommendationHeadline = `Opportunity A (${oppA.company || 'Company A'}) Currently Offers Smoother Technical Alignment`;
    recommendationAnalysis = `Based strictly on your active profile skills, ${oppA.company || 'Opportunity A'} requires learning ${missingA.length} skills (Preparation Effort: ${metricA.preparationEffort}), compared to ${missingB.length} missing skills for ${oppB.company || 'Opportunity B'} (Preparation Effort: ${metricB.preparationEffort}). Key skill to prioritize for A is "${metricA.keyAttentionSkill}".`;
  } else {
    recommendedOpportunity = 'B';
    recommendationHeadline = `Opportunity B (${oppB.company || 'Company B'}) Currently Offers Smoother Technical Alignment`;
    recommendationAnalysis = `Based strictly on your active profile skills, ${oppB.company || 'Opportunity B'} requires learning ${missingB.length} skills (Preparation Effort: ${metricB.preparationEffort}), compared to ${missingA.length} missing skills for ${oppA.company || 'Opportunity A'} (Preparation Effort: ${metricA.preparationEffort}). Key skill to prioritize for B is "${metricB.keyAttentionSkill}".`;
  }

  return {
    opportunityA: oppA,
    opportunityB: oppB,
    metricA,
    metricB,
    recommendationHeadline,
    recommendationAnalysis,
    isBalancedTradeoff,
    recommendedOpportunity,
    tradeoffs,
    disclaimer:
      'PlaceMentor AI PRO comparative assessments are objective evaluations of student-provided information against your saved profile. Preparation effort is an estimate based on missing requirements, not a guarantee of selection.',
    comparedAt: new Date().toISOString()
  };
}
