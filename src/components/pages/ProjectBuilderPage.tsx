import React, { useState } from 'react';
import { ProjectDiscoveryView } from '../project-builder/ProjectDiscoveryView';
import { ProjectWorkspaceView } from '../project-builder/ProjectWorkspaceView';
import { ProjectBuilderService } from '../../services/projectBuilderService';
import { StudentProfileContext } from '../../types/projectBuilder';

interface ProjectBuilderPageProps {
  profileContext?: StudentProfileContext;
  onNavigateToResumeBuilder?: () => void;
}

export const ProjectBuilderPage: React.FC<ProjectBuilderPageProps> = ({
  profileContext = {},
  onNavigateToResumeBuilder,
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(() =>
    ProjectBuilderService.getSelectedProjectId()
  );

  const templates = ProjectBuilderService.getTemplates();
  const selectedTemplate = selectedProjectId
    ? ProjectBuilderService.getTemplateById(selectedProjectId)
    : null;

  const handleSelectProject = (templateId: string) => {
    ProjectBuilderService.setSelectedProjectId(templateId);
    setSelectedProjectId(templateId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToDiscovery = () => {
    ProjectBuilderService.setSelectedProjectId(null);
    setSelectedProjectId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6">
      {selectedTemplate ? (
        <ProjectWorkspaceView
          template={selectedTemplate}
          profileContext={profileContext}
          onBack={handleBackToDiscovery}
          onNavigateToResumeBuilder={onNavigateToResumeBuilder}
        />
      ) : (
        <ProjectDiscoveryView
          templates={templates}
          profileContext={profileContext}
          onSelectProject={handleSelectProject}
        />
      )}
    </div>
  );
};
