import { jsPDF } from 'jspdf';
import {
  GeneratedResumeData,
  ResumeTemplateType,
  ResumeSpacingType,
  ResumeFontType
} from '../types';

/**
 * Sanitize candidate name for clean, valid PDF file download
 */
export function sanitizeFilename(candidateName?: string): string {
  const clean = (candidateName || 'Resume')
    .trim()
    .replace(/[^a-zA-Z0-9_\- ]/g, '')
    .replace(/\s+/g, '_');
  return `${clean || 'Candidate'}_Resume.pdf`;
}

/**
 * Generate a vector, ATS-friendly, multi-page PDF using jsPDF
 * Guaranteeing 100% selectable text, valid PDF bytes, and no CSS rendering errors
 */
export async function generateResumePdf(
  resume: GeneratedResumeData,
  template: ResumeTemplateType = 'modern',
  spacing: ResumeSpacingType = 'standard',
  font: ResumeFontType = 'sans'
): Promise<{ doc: jsPDF; blob: Blob; filename: string }> {
  const filename = sanitizeFilename(resume.contact?.fullName);

  // A4 dimensions in points (pt): 595.28 x 841.89
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
    compress: true
  });

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const marginX = 40;
  const contentWidth = pageWidth - marginX * 2;
  const marginBottom = 45;

  // Font family mapping
  const fontName = font === 'serif' ? 'times' : font === 'mono' ? 'courier' : 'helvetica';

  // Spacing scales
  const scales = {
    compact: { bodySize: 9.5, lineHeight: 12.5, sectionGap: 14, itemGap: 8 },
    standard: { bodySize: 10, lineHeight: 13.5, sectionGap: 16, itemGap: 10 },
    relaxed: { bodySize: 10.5, lineHeight: 15, sectionGap: 20, itemGap: 12 }
  }[spacing] || { bodySize: 10, lineHeight: 13.5, sectionGap: 16, itemGap: 10 };

  let yPos = 36;

  // Helper: check page break
  const ensureSpace = (neededHeight: number) => {
    if (yPos + neededHeight > pageHeight - marginBottom) {
      doc.addPage();
      yPos = 40;
    }
  };

  // Helper: section header
  const drawSectionHeader = (title: string) => {
    ensureSpace(35);
    yPos += scales.sectionGap;

    doc.setFont(fontName, 'bold');
    doc.setFontSize(11);

    if (template === 'modern') {
      doc.setTextColor(30, 58, 138); // blue-900
      doc.text(title.toUpperCase(), marginX, yPos);
      doc.setDrawColor(37, 99, 235); // blue-600
      doc.setLineWidth(1.2);
      doc.line(marginX, yPos + 4, marginX + contentWidth, yPos + 4);
      yPos += 16;
    } else if (template === 'classic') {
      doc.setTextColor(15, 23, 42); // slate-900
      doc.text(title.toUpperCase(), marginX, yPos);
      doc.setDrawColor(15, 23, 42);
      doc.setLineWidth(1);
      doc.line(marginX, yPos + 3, marginX + contentWidth, yPos + 3);
      yPos += 14;
    } else {
      // Minimal
      doc.setTextColor(30, 41, 59);
      doc.text(title.toUpperCase(), marginX, yPos);
      doc.setDrawColor(226, 232, 240); // slate-200
      doc.setLineWidth(0.75);
      doc.line(marginX, yPos + 3, marginX + contentWidth, yPos + 3);
      yPos += 14;
    }

    doc.setFont(fontName, 'normal');
    doc.setTextColor(51, 65, 85); // slate-700
    doc.setFontSize(scales.bodySize);
  };

  // ==========================================
  // 1. HEADER SECTION
  // ==========================================
  const candidateName = (resume.contact?.fullName || 'Candidate Name').trim().toUpperCase();
  const targetRole = (resume.targetRole || 'Software Engineer').trim();
  const companySuffix = resume.targetCompany ? ` • ${resume.targetCompany.trim()}` : '';

  // Contact items array
  const contactParts: string[] = [];
  if (resume.contact?.email) contactParts.push(resume.contact.email.trim());
  if (resume.contact?.phone) contactParts.push(resume.contact.phone.trim());
  if (resume.contact?.location) contactParts.push(resume.contact.location.trim());
  if (resume.contact?.linkedin) {
    contactParts.push(resume.contact.linkedin.replace(/^https?:\/\/(www\.)?/, ''));
  }
  if (resume.contact?.github) {
    contactParts.push(resume.contact.github.replace(/^https?:\/\/(www\.)?/, ''));
  }
  if (resume.contact?.portfolio) {
    contactParts.push(resume.contact.portfolio.replace(/^https?:\/\/(www\.)?/, ''));
  }

  if (template === 'modern') {
    // Modern: Navy top header block
    const bannerHeight = 82;
    doc.setFillColor(30, 58, 138); // Navy blue #1e3a8a
    doc.rect(0, 0, pageWidth, bannerHeight, 'F');

    // Name
    doc.setFont(fontName, 'bold');
    doc.setFontSize(20);
    doc.setTextColor(255, 255, 255);
    doc.text(candidateName, marginX, 32);

    // Subtitle Role
    doc.setFont(fontName, 'normal');
    doc.setFontSize(11);
    doc.setTextColor(191, 219, 254); // blue-200
    doc.text(`${targetRole}${companySuffix}`, marginX, 48);

    // Contact line
    doc.setFontSize(8.5);
    doc.setTextColor(224, 231, 255);
    const contactLine = contactParts.join('  |  ');
    const contactLines = doc.splitTextToSize(contactLine, contentWidth);
    doc.text(contactLines, marginX, 64);

    yPos = bannerHeight + 10;
  } else if (template === 'classic') {
    // Classic: Centered traditional layout
    doc.setFont(fontName, 'bold');
    doc.setFontSize(22);
    doc.setTextColor(15, 23, 42);
    doc.text(candidateName, pageWidth / 2, yPos + 12, { align: 'center' });
    yPos += 28;

    doc.setFont(fontName, 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(71, 85, 105);
    doc.text(`${targetRole}${companySuffix}`, pageWidth / 2, yPos, { align: 'center' });
    yPos += 14;

    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    const contactLine = contactParts.join('  •  ');
    const contactLines = doc.splitTextToSize(contactLine, contentWidth);
    doc.text(contactLines, pageWidth / 2, yPos, { align: 'center' });
    yPos += contactLines.length * 11 + 6;

    // Divider rule
    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(1.2);
    doc.line(marginX, yPos, marginX + contentWidth, yPos);
    yPos += 8;
  } else {
    // Minimal: Clean, left-aligned
    doc.setFont(fontName, 'bold');
    doc.setFontSize(20);
    doc.setTextColor(15, 23, 42);
    doc.text(candidateName, marginX, yPos + 10);
    yPos += 26;

    doc.setFont(fontName, 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(71, 85, 105);
    doc.text(`${targetRole}${companySuffix}`, marginX, yPos);
    yPos += 14;

    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    const contactLine = contactParts.join('  /  ');
    const contactLines = doc.splitTextToSize(contactLine, contentWidth);
    doc.text(contactLines, marginX, yPos);
    yPos += contactLines.length * 11 + 6;

    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.8);
    doc.line(marginX, yPos, marginX + contentWidth, yPos);
    yPos += 8;
  }

  // ==========================================
  // 2. PROFESSIONAL SUMMARY
  // ==========================================
  if (resume.summary && resume.summary.trim()) {
    drawSectionHeader('Professional Summary');
    doc.setFont(fontName, 'normal');
    doc.setFontSize(scales.bodySize);
    doc.setTextColor(51, 65, 85);

    const summaryLines = doc.splitTextToSize(resume.summary.trim(), contentWidth);
    ensureSpace(summaryLines.length * scales.lineHeight);
    doc.text(summaryLines, marginX, yPos);
    yPos += summaryLines.length * scales.lineHeight + 4;
  }

  // ==========================================
  // 3. TECHNICAL SKILLS
  // ==========================================
  if (resume.skills && resume.skills.length > 0) {
    drawSectionHeader('Technical Skills');

    for (const cat of resume.skills) {
      if (!cat.category && (!cat.skills || cat.skills.length === 0)) continue;

      const categoryTitle = `${cat.category}: `;
      const skillsText = (cat.skills || []).join(', ');

      doc.setFont(fontName, 'bold');
      const catWidth = doc.getTextWidth(categoryTitle);

      const remainingWidth = contentWidth - catWidth;
      doc.setFont(fontName, 'normal');
      const wrappedSkills = doc.splitTextToSize(skillsText, remainingWidth > 150 ? remainingWidth : contentWidth);

      ensureSpace(wrappedSkills.length * scales.lineHeight + 4);

      if (remainingWidth > 150) {
        // Render category bold and skills on the same line
        doc.setFont(fontName, 'bold');
        doc.setTextColor(30, 41, 59);
        doc.text(categoryTitle, marginX, yPos);

        doc.setFont(fontName, 'normal');
        doc.setTextColor(71, 85, 105);
        doc.text(wrappedSkills[0], marginX + catWidth, yPos);

        for (let i = 1; i < wrappedSkills.length; i++) {
          yPos += scales.lineHeight;
          doc.text(wrappedSkills[i], marginX + catWidth, yPos);
        }
      } else {
        doc.setFont(fontName, 'bold');
        doc.setTextColor(30, 41, 59);
        doc.text(categoryTitle, marginX, yPos);
        yPos += scales.lineHeight;

        doc.setFont(fontName, 'normal');
        doc.setTextColor(71, 85, 105);
        doc.text(wrappedSkills, marginX + 12, yPos);
        yPos += (wrappedSkills.length - 1) * scales.lineHeight;
      }

      yPos += scales.lineHeight + 2;
    }
  }

  // ==========================================
  // 4. KEY TECHNICAL PROJECTS
  // ==========================================
  if (resume.projects && resume.projects.length > 0) {
    drawSectionHeader('Technical Projects');

    for (const proj of resume.projects) {
      ensureSpace(40);

      // Project Title & Tech
      doc.setFont(fontName, 'bold');
      doc.setFontSize(scales.bodySize + 0.5);
      doc.setTextColor(15, 23, 42);
      doc.text(proj.title || 'Technical Project', marginX, yPos);

      let techOffset = marginX + doc.getTextWidth(proj.title || 'Technical Project') + 6;
      if (proj.technologies && proj.technologies.length > 0 && techOffset < pageWidth - 160) {
        doc.setFont(fontName, 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(37, 99, 235); // blue-600
        doc.text(`[ ${proj.technologies.join(', ')} ]`, techOffset, yPos);
      }

      // Link / Role right aligned
      if (proj.githubUrl || proj.role) {
        const metaRight = (proj.githubUrl || proj.role || '').replace(/^https?:\/\/(www\.)?/, '');
        doc.setFont(fontName, 'italic');
        doc.setFontSize(8.5);
        doc.setTextColor(100, 116, 139);
        doc.text(metaRight, marginX + contentWidth, yPos, { align: 'right' });
      }

      yPos += scales.lineHeight;

      // Project Bullets
      if (proj.bullets && proj.bullets.length > 0) {
        doc.setFont(fontName, 'normal');
        doc.setFontSize(scales.bodySize);
        doc.setTextColor(51, 65, 85);

        for (const bullet of proj.bullets) {
          if (!bullet || !bullet.trim()) continue;
          const cleanBullet = bullet.replace(/^[•\-\*]\s*/, '').trim();
          const bulletLines = doc.splitTextToSize(cleanBullet, contentWidth - 14);

          ensureSpace(bulletLines.length * scales.lineHeight + 2);

          doc.setTextColor(37, 99, 235);
          doc.text('•', marginX + 3, yPos);
          doc.setTextColor(51, 65, 85);
          doc.text(bulletLines, marginX + 14, yPos);

          yPos += bulletLines.length * scales.lineHeight + 2;
        }
      }

      yPos += 4;
    }
  }

  // ==========================================
  // 5. EXPERIENCE & INTERNSHIPS (Optional for freshers)
  // ==========================================
  if (resume.experience && resume.experience.length > 0) {
    drawSectionHeader('Work Experience & Internships');

    for (const exp of resume.experience) {
      ensureSpace(35);

      doc.setFont(fontName, 'bold');
      doc.setFontSize(scales.bodySize + 0.5);
      doc.setTextColor(15, 23, 42);
      doc.text(exp.role || 'Intern / Engineer', marginX, yPos);

      const roleWidth = doc.getTextWidth(exp.role || 'Intern / Engineer');
      doc.setFont(fontName, 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(`  —  ${exp.company || 'Company'}`, marginX + roleWidth, yPos);

      // Date range right aligned
      const dateRange = `${exp.startDate || ''} ${exp.endDate ? `– ${exp.endDate}` : ''}`.trim();
      if (dateRange) {
        doc.setFontSize(8.5);
        doc.setTextColor(100, 116, 139);
        doc.text(dateRange, marginX + contentWidth, yPos, { align: 'right' });
      }

      yPos += scales.lineHeight;

      // Bullets
      if (exp.bullets && exp.bullets.length > 0) {
        doc.setFont(fontName, 'normal');
        doc.setFontSize(scales.bodySize);
        doc.setTextColor(51, 65, 85);

        for (const bullet of exp.bullets) {
          if (!bullet || !bullet.trim()) continue;
          const cleanBullet = bullet.replace(/^[•\-\*]\s*/, '').trim();
          const bulletLines = doc.splitTextToSize(cleanBullet, contentWidth - 14);

          ensureSpace(bulletLines.length * scales.lineHeight + 2);

          doc.setTextColor(37, 99, 235);
          doc.text('•', marginX + 3, yPos);
          doc.setTextColor(51, 65, 85);
          doc.text(bulletLines, marginX + 14, yPos);

          yPos += bulletLines.length * scales.lineHeight + 2;
        }
      }

      yPos += 4;
    }
  }

  // ==========================================
  // 6. EDUCATION
  // ==========================================
  if (resume.education && resume.education.length > 0) {
    drawSectionHeader('Education');

    for (const edu of resume.education) {
      ensureSpace(32);

      // Institution
      doc.setFont(fontName, 'bold');
      doc.setFontSize(scales.bodySize + 0.5);
      doc.setTextColor(15, 23, 42);
      doc.text(edu.institution || 'University', marginX, yPos);

      // End year right aligned
      if (edu.endYear) {
        doc.setFont(fontName, 'normal');
        doc.setFontSize(9);
        doc.setTextColor(100, 116, 139);
        doc.text(edu.endYear, marginX + contentWidth, yPos, { align: 'right' });
      }

      yPos += scales.lineHeight;

      // Degree & Branch
      doc.setFont(fontName, 'normal');
      doc.setFontSize(scales.bodySize);
      doc.setTextColor(71, 85, 105);
      const degreeText = `${edu.degree || 'Degree'}${edu.fieldOfStudy ? ` in ${edu.fieldOfStudy}` : ''}`;
      doc.text(degreeText, marginX, yPos);

      // CGPA right aligned
      if (edu.cgpaOrPercentage) {
        doc.setFont(fontName, 'bold');
        doc.setTextColor(30, 58, 138); // blue-900
        doc.text(edu.cgpaOrPercentage, marginX + contentWidth, yPos, { align: 'right' });
      }

      yPos += scales.lineHeight + 2;

      // Highlights
      if (edu.highlights && edu.highlights.length > 0) {
        doc.setFont(fontName, 'italic');
        doc.setFontSize(8.5);
        doc.setTextColor(100, 116, 139);
        const highlightsLine = edu.highlights.join('  •  ');
        doc.text(highlightsLine, marginX, yPos);
        yPos += 12;
      }
    }
  }

  // ==========================================
  // 7. CERTIFICATIONS & ACHIEVEMENTS
  // ==========================================
  const hasCerts = resume.certifications && resume.certifications.length > 0;
  const hasAchs = resume.achievements && resume.achievements.length > 0;

  if (hasCerts || hasAchs) {
    drawSectionHeader('Certifications & Honors');

    if (hasCerts) {
      doc.setFont(fontName, 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(30, 41, 59);
      doc.text('Certifications:', marginX, yPos);
      yPos += scales.lineHeight;

      doc.setFont(fontName, 'normal');
      doc.setFontSize(scales.bodySize);
      doc.setTextColor(51, 65, 85);

      for (const cert of resume.certifications) {
        ensureSpace(scales.lineHeight);
        const certLine = `• ${cert.name}${cert.issuer ? ` (${cert.issuer})` : ''}${cert.date ? ` — ${cert.date}` : ''}`;
        doc.text(certLine, marginX + 4, yPos);
        yPos += scales.lineHeight;
      }
      yPos += 4;
    }

    if (hasAchs) {
      ensureSpace(24);
      doc.setFont(fontName, 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(30, 41, 59);
      doc.text('Key Achievements:', marginX, yPos);
      yPos += scales.lineHeight;

      doc.setFont(fontName, 'normal');
      doc.setFontSize(scales.bodySize);
      doc.setTextColor(51, 65, 85);

      for (const ach of resume.achievements) {
        ensureSpace(scales.lineHeight + 2);
        const achLine = `• ${ach.title}${ach.year ? ` (${ach.year})` : ''}`;
        doc.text(achLine, marginX + 4, yPos);
        yPos += scales.lineHeight;

        if (ach.description) {
          doc.setFont(fontName, 'italic');
          doc.setFontSize(8.5);
          doc.setTextColor(100, 116, 139);
          const descLines = doc.splitTextToSize(ach.description, contentWidth - 20);
          doc.text(descLines, marginX + 14, yPos);
          yPos += descLines.length * 11 + 2;
          doc.setFont(fontName, 'normal');
          doc.setFontSize(scales.bodySize);
          doc.setTextColor(51, 65, 85);
        }
      }
    }
  }

  // Generate output blob
  const blob = doc.output('blob');

  return { doc, blob, filename };
}

/**
 * Trigger genuine browser download for generated resume PDF
 */
export async function downloadResumePdf(
  resume: GeneratedResumeData,
  template: ResumeTemplateType = 'modern',
  spacing: ResumeSpacingType = 'standard',
  font: ResumeFontType = 'sans'
): Promise<{ filename: string; sizeBytes: number }> {
  const { blob, filename } = await generateResumePdf(resume, template, spacing, font);

  if (!blob || blob.size === 0) {
    throw new Error('Generated PDF is empty.');
  }

  // Create temporary object URL and trigger native browser download
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.target = '_self';
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();

  setTimeout(() => {
    try {
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
    } catch (e) {
      // ignore
    }
  }, 4000);

  return { filename, sizeBytes: blob.size };
}

/**
 * Create a preview URL for generated PDF
 */
export async function createResumePdfPreviewUrl(
  resume: GeneratedResumeData,
  template: ResumeTemplateType = 'modern',
  spacing: ResumeSpacingType = 'standard',
  font: ResumeFontType = 'sans'
): Promise<{ url: string; blob: Blob; filename: string; revoke: () => void }> {
  const { blob, filename } = await generateResumePdf(resume, template, spacing, font);
  const url = URL.createObjectURL(blob);
  return {
    url,
    blob,
    filename,
    revoke: () => URL.revokeObjectURL(url)
  };
}

/**
 * Share resume via Web Share API with genuine File object, fallback to download
 */
export async function shareResumePdf(
  resume: GeneratedResumeData,
  template: ResumeTemplateType = 'modern',
  spacing: ResumeSpacingType = 'standard',
  font: ResumeFontType = 'sans'
): Promise<{ success: boolean; sharedViaApi: boolean; message: string }> {
  const { blob, filename } = await generateResumePdf(resume, template, spacing, font);
  const candidateName = resume.contact?.fullName || 'Candidate';

  // Check Web Share API File support
  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      const file = new File([blob], filename, { type: 'application/pdf' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `${candidateName} Resume`,
          text: `Professional Resume of ${candidateName} (${resume.targetRole || 'Software Engineer'})`
        });
        return {
          success: true,
          sharedViaApi: true,
          message: 'Resume shared successfully via system dialog!'
        };
      }
    } catch (shareErr: any) {
      if (shareErr.name === 'AbortError') {
        return {
          success: false,
          sharedViaApi: true,
          message: 'Share operation was cancelled.'
        };
      }
      console.warn('Web Share API error, using fallback:', shareErr);
    }
  }

  // Fallback: direct download
  await downloadResumePdf(resume, template, spacing, font);
  return {
    success: true,
    sharedViaApi: false,
    message: 'File sharing is not supported in this browser. The PDF was downloaded directly to your device.'
  };
}

/**
 * Legacy backwards-compatible export function
 */
export async function exportResumeToPdf(
  _elementId: string,
  candidateName: string = 'Resume',
  resumeData?: GeneratedResumeData
): Promise<void> {
  if (resumeData) {
    await downloadResumePdf(resumeData);
    return;
  }
  // Fallback if only elementId passed: trigger browser print
  window.print();
}
