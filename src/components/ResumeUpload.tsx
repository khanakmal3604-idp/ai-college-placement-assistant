import React, { useRef, useState, useEffect } from 'react';
import {
  Upload,
  FileText,
  CheckCircle2,
  X,
  AlertCircle,
  FileCheck,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  Loader2,
  FileSearch,
  Sparkles
} from 'lucide-react';
import { UploadedFileMeta } from '../types';
import { extractTextFromPdf } from '../utils/pdfExtractor';
import { SAMPLE_PRESETS } from '../data/mockData';

interface ResumeUploadProps {
  uploadedFile: UploadedFileMeta | null;
  extractedText: string;
  onFileSelect: (file: UploadedFileMeta | null) => void;
  onExtractedTextChange: (text: string) => void;
  error?: string | null;
}

export const ResumeUpload: React.FC<ResumeUploadProps> = ({
  uploadedFile,
  extractedText,
  onFileSelect,
  onExtractedTextChange,
  error
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionError, setExtractionError] = useState<string | null>(null);
  const [isTextExpanded, setIsTextExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  // Clear local error when file is removed
  useEffect(() => {
    if (!uploadedFile) {
      setExtractionError(null);
      setIsExtracting(false);
    }
  }, [uploadedFile]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      handleProcessFile(file);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      handleProcessFile(file);
    }
    // Always clear input value so selecting the same file again triggers onChange
    if (e.target) {
      e.target.value = '';
    }
  };

  const handleProcessFile = async (file: File) => {
    const lowerName = file.name.toLowerCase();
    const isValidFormat =
      file.type === 'application/pdf' ||
      file.type.startsWith('text/') ||
      lowerName.endsWith('.pdf') ||
      lowerName.endsWith('.cv') ||
      lowerName.endsWith('.txt') ||
      lowerName.endsWith('.docx');

    if (!isValidFormat) {
      setExtractionError('Please upload a valid resume document (.pdf, .cv, or .txt).');
      return;
    }

    setIsExtracting(true);
    setExtractionError(null);

    const fileMeta: UploadedFileMeta = {
      name: file.name,
      size: file.size,
      type: file.type || (lowerName.endsWith('.cv') ? 'text/plain' : 'application/pdf'),
      lastModified: file.lastModified,
      previewUrl: URL.createObjectURL(file)
    };

    try {
      // Step 1 & 2: Read uploaded document and extract text
      const extraction = await extractTextFromPdf(file);

      // Step 3: Store extracted text and metadata
      fileMeta.extractedText = extraction.text;
      fileMeta.pageCount = extraction.pageCount;

      onFileSelect(fileMeta);
      onExtractedTextChange(extraction.text);
      setIsExtracting(false);
      setExtractionError(null);
    } catch (err: any) {
      console.error('Document text extraction error:', err);
      const errorMessage =
        err?.message ||
        'Could not extract text from this document. Ensure the file contains selectable text and is not corrupted.';
      setExtractionError(errorMessage);
      setIsExtracting(false);
      onFileSelect(fileMeta);
      onExtractedTextChange('');
    }
  };

  const handleSampleResume = (type: 'sde' | 'da') => {
    const preset = type === 'sde' ? SAMPLE_PRESETS[0] : SAMPLE_PRESETS[1];
    setExtractionError(null);
    setIsExtracting(false);

    const sampleMeta: UploadedFileMeta = {
      name: preset.resumeFileName,
      size: preset.resumeFileSize,
      type: 'application/pdf',
      lastModified: Date.now(),
      extractedText: preset.extractedText || '',
      pageCount: 1
    };

    onFileSelect(sampleMeta);
    onExtractedTextChange(preset.extractedText || '');
  };

  const handleRemoveFile = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onFileSelect(null);
    onExtractedTextChange('');
    setExtractionError(null);
    setIsExtracting(false);
    setIsTextExpanded(false);
  };

  const handleCopyExtractedText = () => {
    if (!extractedText) return;
    navigator.clipboard.writeText(extractedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    const kb = bytes / 1024;
    if (kb < 1024) return kb.toFixed(1) + ' KB';
    return (kb / 1024).toFixed(1) + ' MB';
  };

  const wordCount = extractedText.trim() ? extractedText.trim().split(/\s+/).length : 0;
  const charCount = extractedText.length;

  return (
    <div id="resume-upload-section" className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs transition-colors duration-200">

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-semibold text-sm">
            1
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>Resume Upload & Text Extraction</span>
              <span className="text-xs font-normal text-rose-500 font-medium">*Required</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Upload your student resume in PDF or CV format to automatically extract candidate text
            </p>
          </div>
        </div>

        {uploadedFile && extractedText && (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Extracted</span>
          </span>
        )}
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        id="resume-file-input"
        type="file"
        accept=".pdf,.cv,.txt,.docx,application/pdf,text/plain"
        onChange={handleFileInputChange}
        className="hidden"
      />

      {/* Upload Box or Selected File Card */}
      {!uploadedFile ? (
        <div className="space-y-4">
          <div
            id="resume-dropzone"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer rounded-3xl border-2 border-dashed transition-all duration-200 p-8 sm:p-12 text-center flex flex-col items-center justify-center ${
              isDragging
                ? 'border-[#4778F5] bg-[#EAF1FF]/60 scale-[0.99]'
                : error || extractionError
                ? 'border-rose-300 dark:border-rose-800 bg-rose-50/30 dark:bg-rose-950/20 hover:bg-rose-50/50'
                : 'border-[#E8EDF5] dark:border-slate-700 hover:border-[#4778F5] bg-[#F5F7FB]/70 dark:bg-slate-950/40 hover:bg-[#EAF1FF]/40'
            }`}
          >
            {/* Center Cloud Upload Graphic */}
            <div className="w-16 h-16 rounded-3xl bg-[#EAF1FF] text-[#4778F5] flex items-center justify-center mb-4 shadow-sm group-hover:scale-105 transition-transform">
              <Upload className="w-8 h-8" />
            </div>
            <h3 className="text-base font-extrabold text-[#17233B] dark:text-white">
              Upload Your Resume
            </h3>
            <p className="text-xs text-[#718096] dark:text-slate-400 mt-1 max-w-sm">
              Drag & drop your PDF file here, or <span className="text-[#4778F5] font-bold underline">choose file</span> from your device
            </p>
            <div className="mt-4 flex items-center gap-2 text-[10px] text-[#718096] bg-white dark:bg-slate-800 px-3 py-1 rounded-full border border-[#E8EDF5] dark:border-slate-700">
              <span>PDF, CV, TXT up to 10MB</span>
              <span>•</span>
              <span className="text-emerald-600 font-semibold">ATS Compliant Parser</span>
            </div>
          </div>

          {/* Explicit Sample Presets: Separated outside the dropzone */}
          <div className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <span className="text-slate-500 dark:text-slate-400 font-medium">
              Don't have your resume ready? Test with sample profiles:
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                id="btn-sample-sde-resume"
                onClick={() => handleSampleResume('sde')}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 text-slate-700 dark:text-slate-300 shadow-2xs transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />
                <span>CS / SDE Sample</span>
              </button>
              <button
                type="button"
                id="btn-sample-da-resume"
                onClick={() => handleSampleResume('da')}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 text-slate-700 dark:text-slate-300 shadow-2xs transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />
                <span>Data Analyst Sample</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Selected File Card */
        <div id="resume-selected-card" className="p-4 rounded-xl border border-blue-200 dark:border-blue-800/80 bg-blue-50/40 dark:bg-blue-950/30">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3 min-w-0">
              <div className="w-11 h-11 rounded-lg bg-blue-600 dark:bg-blue-500 text-white flex items-center justify-center shadow-xs shrink-0">
                {isExtracting ? (
                  <Loader2 className="w-6 h-6 animate-spin text-white" />
                ) : (
                  <FileCheck className="w-6 h-6" />
                )}
              </div>
              <div className="min-w-0">
                <p id="resume-filename-display" className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {uploadedFile.name}
                </p>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  <span>{formatFileSize(uploadedFile.size)}</span>
                  <span>•</span>
                  {isExtracting ? (
                    <span className="text-blue-600 dark:text-blue-400 font-medium flex items-center gap-1">
                      <Loader2 className="w-3 h-3 inline animate-spin" /> Extracting PDF text...
                    </span>
                  ) : extractedText ? (
                    <span id="resume-extract-success-badge" className="text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 inline" /> {wordCount} words extracted
                    </span>
                  ) : (
                    <span className="text-slate-500 dark:text-slate-400">PDF Loaded</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-1.5 shrink-0">
              <button
                type="button"
                id="resume-change-btn"
                onClick={() => fileInputRef.current?.click()}
                disabled={isExtracting}
                className="px-2.5 py-1 text-xs font-medium text-blue-700 dark:text-blue-300 hover:text-blue-900 dark:hover:text-blue-200 hover:bg-blue-100 dark:hover:bg-blue-900/60 rounded-md transition-colors disabled:opacity-50 cursor-pointer"
              >
                Replace
              </button>
              <button
                type="button"
                id="resume-remove-btn"
                onClick={handleRemoveFile}
                className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-md hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                title="Remove file"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Success Message Banner */}
      {uploadedFile && extractedText && !isExtracting && !extractionError && (
        <div
          id="resume-extraction-success-banner"
          className="mt-3 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/80 flex items-center justify-between gap-2 text-xs text-emerald-800 dark:text-emerald-300 animate-in fade-in duration-200"
        >
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span id="resume-success-msg-text" className="font-semibold">
              Resume text extracted successfully.
            </span>
          </div>
          <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-mono hidden sm:inline">
            {wordCount} words • {charCount} chars
          </span>
        </div>
      )}

      {/* Step 7: Clear Error Message if PDF cannot be read */}
      {extractionError && (
        <div
          id="resume-extraction-error-banner"
          className="mt-3 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/80 flex items-start space-x-2 text-xs text-rose-800 dark:text-rose-300 animate-in fade-in duration-200"
        >
          <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Unable to read PDF text:</p>
            <p className="mt-0.5 text-rose-700 dark:text-rose-300/90">{extractionError}</p>
          </div>
        </div>
      )}

      {/* General validation error */}
      {error && !extractionError && (
        <div id="resume-error-msg" className="mt-2.5 flex items-center space-x-1.5 text-xs text-rose-600 dark:text-rose-400 font-medium">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Step 5 & 6: Expandable Section "View Extracted Resume Text" */}
      {uploadedFile && extractedText && (
        <div
          id="view-extracted-resume-section"
          className="mt-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 overflow-hidden transition-all duration-200"
        >
          {/* Expandable Accordion Header */}
          <button
            type="button"
            id="btn-toggle-extracted-text"
            onClick={() => setIsTextExpanded(!isTextExpanded)}
            className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors"
          >
            <div className="flex items-center space-x-2.5">
              <FileSearch className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
                View Extracted Resume Text
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60">
                {wordCount} words
              </span>
            </div>

            <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="hidden sm:inline font-medium">
                {isTextExpanded ? 'Hide Extracted Text' : 'Click to Verify Extracted Content'}
              </span>
              {isTextExpanded ? (
                <ChevronUp className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              )}
            </div>
          </button>

          {/* Expanded Content Box */}
          {isTextExpanded && (
            <div
              id="extracted-resume-text-container"
              className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 animate-in fade-in duration-200"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <div className="flex items-center space-x-2">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Raw Extracted Resume Text:</span>
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
                    (Verified by in-browser PDF parser)
                  </span>
                </div>

                <button
                  type="button"
                  id="btn-copy-extracted-text"
                  onClick={handleCopyExtractedText}
                  className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors"
                  title="Copy extracted text to clipboard"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-emerald-700 dark:text-emerald-300 font-semibold">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                      <span>Copy Text</span>
                    </>
                  )}
                </button>
              </div>

              {/* Scrollable Text View */}
              <div
                id="extracted-text-viewer"
                className="max-h-80 overflow-y-auto p-4 rounded-xl bg-slate-50/80 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 font-mono text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed select-text"
              >
                {extractedText}
              </div>

              <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
                <span>Use this preview to confirm all sections, projects, and skills were read accurately.</span>
                <span className="font-mono">{charCount} characters total</span>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
};
