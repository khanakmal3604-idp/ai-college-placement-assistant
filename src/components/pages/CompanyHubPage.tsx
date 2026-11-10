/**
 * Company Preparation Hub Page Container
 * PlaceMentor AI PRO
 */

import React, { useState, useEffect } from 'react';
import {
  NavigationPage,
  PlacementAnalysisResult,
  ResumeAiAnalysis,
  UploadedFileMeta
} from '../../types';
import { COMPANIES_DATA } from '../../data/companyHubData';
import { CompanyHubService } from '../../services/companyHubService';
import { CompanyDiscoveryView } from '../company-hub/CompanyDiscoveryView';
import { CompanyDetailView } from '../company-hub/CompanyDetailView';

interface CompanyHubPageProps {
  onNavigate: (page: NavigationPage) => void;
  result?: PlacementAnalysisResult | null;
  aiAnalysis?: ResumeAiAnalysis | null;
  uploadedFile?: UploadedFileMeta | null;
  targetCompany?: string;
  targetRole?: string;
}

export const CompanyHubPage: React.FC<CompanyHubPageProps> = ({
  onNavigate,
  result,
  aiAnalysis,
  uploadedFile,
  targetCompany,
  targetRole
}) => {
  // Check if targetCompany matches one of our known companies
  const initialCompanyId = React.useMemo(() => {
    if (!targetCompany) return null;
    const match = COMPANIES_DATA.find(
      (c) =>
        c.name.toLowerCase().includes(targetCompany.toLowerCase()) ||
        targetCompany.toLowerCase().includes(c.slug.toLowerCase())
    );
    return match ? match.id : null;
  }, [targetCompany]);

  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(initialCompanyId);
  const [savedCompanyIds, setSavedCompanyIds] = useState<string[]>(() =>
    CompanyHubService.getSavedCompanyIds()
  );
  const [recentCompanyIds, setRecentCompanyIds] = useState<string[]>(() =>
    CompanyHubService.getRecentCompanyIds()
  );

  // Extract candidate skills from AI analysis, result, or resume text
  const candidateSkills = React.useMemo(() => {
    if (aiAnalysis?.skills && aiAnalysis.skills.length > 0) {
      return aiAnalysis.skills;
    }
    if (result?.strongSkills && result.strongSkills.length > 0) {
      return result.strongSkills.map((s) => s.name);
    }
    return [];
  }, [aiAnalysis, result]);

  // Extract candidate projects
  const candidateProjects = React.useMemo(() => {
    if (aiAnalysis?.projects && aiAnalysis.projects.length > 0) {
      return aiAnalysis.projects;
    }
    return [];
  }, [aiAnalysis]);

  // Handle selecting a company
  const handleSelectCompany = (id: string) => {
    CompanyHubService.recordCompanyVisit(id);
    setRecentCompanyIds(CompanyHubService.getRecentCompanyIds());
    setSelectedCompanyId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle toggling save/favorite
  const handleToggleSaveCompany = (id: string) => {
    CompanyHubService.toggleSaveCompany(id);
    setSavedCompanyIds(CompanyHubService.getSavedCompanyIds());
  };

  const selectedCompany = COMPANIES_DATA.find((c) => c.id === selectedCompanyId);

  return (
    <div className="space-y-6">
      {selectedCompany ? (
        <CompanyDetailView
          company={selectedCompany}
          onBack={() => {
            setSelectedCompanyId(null);
            setRecentCompanyIds(CompanyHubService.getRecentCompanyIds());
            setSavedCompanyIds(CompanyHubService.getSavedCompanyIds());
          }}
          candidateSkills={candidateSkills}
          candidateProjects={candidateProjects}
          onNavigate={onNavigate}
        />
      ) : (
        <CompanyDiscoveryView
          companies={COMPANIES_DATA}
          onSelectCompany={handleSelectCompany}
          savedCompanyIds={savedCompanyIds}
          recentCompanyIds={recentCompanyIds}
          onToggleSaveCompany={handleToggleSaveCompany}
        />
      )}
    </div>
  );
};
