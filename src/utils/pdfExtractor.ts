import * as pdfjsLib from 'pdfjs-dist';

// Use local worker bundled by Vite if available, with cdnjs fallback
try {
  if (typeof window !== 'undefined') {
    // In Vite, new URL(...) with import.meta.url creates a local bundled asset URL
    try {
      pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
        'pdfjs-dist/build/pdf.worker.min.mjs',
        import.meta.url
      ).toString();
    } catch {
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version || '4.10.38'}/pdf.worker.min.mjs`;
    }
  }
} catch (err) {
  console.warn('PDF.js worker setup note:', err);
}

export interface ExtractedPdfResult {
  text: string;
  pageCount: number;
  wordCount: number;
  characterCount: number;
}

/**
 * Converts an ArrayBuffer to a base64 string
 */
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

/**
 * Server-side extraction fallback via /api/extract-pdf-text
 */
async function extractViaServerFallback(arrayBuffer: ArrayBuffer, fileName?: string): Promise<ExtractedPdfResult> {
  const base64 = arrayBufferToBase64(arrayBuffer);
  const response = await fetch('/api/extract-pdf-text', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    body: JSON.stringify({
      fileBase64: base64,
      fileName: fileName || 'uploaded_resume'
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Server extraction failed with status ${response.status}`);
  }

  const data = await response.json();
  if (!data.success || !data.text) {
    throw new Error(data.error || 'Server could not extract text from document');
  }

  return {
    text: data.text,
    pageCount: data.pageCount || 1,
    wordCount: data.wordCount || data.text.split(/\s+/).filter(Boolean).length,
    characterCount: data.characterCount || data.text.length
  };
}

/**
 * Reads a PDF, .CV, or text File/ArrayBuffer and extracts its complete selectable text.
 * Falls back to server-side extraction if browser worker encounters any sandbox or CORS issue.
 */
export async function extractTextFromPdf(fileOrBuffer: File | ArrayBuffer): Promise<ExtractedPdfResult> {
  let arrayBuffer: ArrayBuffer;
  let fileName = '';

  if (fileOrBuffer instanceof File) {
    fileName = fileOrBuffer.name;
    arrayBuffer = await fileOrBuffer.arrayBuffer();

    // Check if the file is a plain text or markdown resume (.cv, .txt, .md)
    const lowerName = fileName.toLowerCase();
    const isTextExtension = lowerName.endsWith('.txt') || lowerName.endsWith('.md');
    
    // Quick test for %PDF magic bytes
    const headerBytes = new Uint8Array(arrayBuffer.slice(0, 5));
    const isPdfHeader =
      headerBytes[0] === 0x25 &&
      headerBytes[1] === 0x50 &&
      headerBytes[2] === 0x44 &&
      headerBytes[3] === 0x46; // %PDF

    // If it's a text file or not a PDF header, try reading text directly first
    if (isTextExtension || (!isPdfHeader && (fileOrBuffer.type.startsWith('text/') || lowerName.endsWith('.cv')))) {
      try {
        const textContent = await fileOrBuffer.text();
        if (textContent && textContent.trim().length >= 10) {
          const trimmed = textContent.trim();
          return {
            text: trimmed,
            pageCount: 1,
            wordCount: trimmed.split(/\s+/).filter(Boolean).length,
            characterCount: trimmed.length
          };
        }
      } catch {
        // Fall through to PDF or server parsing
      }
    }
  } else {
    arrayBuffer = fileOrBuffer;
  }

  if (!arrayBuffer || arrayBuffer.byteLength === 0) {
    throw new Error('The selected resume document is empty (0 bytes).');
  }

  // First attempt: Extract in-browser via PDF.js
  try {
    const typedArray = new Uint8Array(arrayBuffer);

    const loadingTask = pdfjsLib.getDocument({
      data: typedArray,
      useWorkerFetch: false,
      useSystemFonts: true,
      disableFontFace: true
    });

    const pdf = await loadingTask.promise;
    const numPages = pdf.numPages;

    if (numPages > 0) {
      const pageTextPromises: Promise<string>[] = [];

      for (let pageNum = 1; pageNum <= numPages; pageNum++) {
        pageTextPromises.push(
          (async () => {
            try {
              const page = await pdf.getPage(pageNum);
              const textContent = await page.getTextContent();

              let lastY: number | null = null;
              let pageString = '';

              for (const item of textContent.items) {
                if ('str' in item) {
                  const itemStr = (item as { str: string }).str;
                  const currentY =
                    'transform' in item && Array.isArray((item as any).transform)
                      ? (item as any).transform[5]
                      : null;

                  if (lastY !== null && currentY !== null && Math.abs(currentY - lastY) > 6) {
                    pageString += '\n' + itemStr;
                  } else if (
                    pageString.length > 0 &&
                    !pageString.endsWith(' ') &&
                    !pageString.endsWith('\n') &&
                    itemStr.trim().length > 0
                  ) {
                    pageString += ' ' + itemStr;
                  } else {
                    pageString += itemStr;
                  }
                  lastY = currentY;
                }
              }

              return pageString.trim();
            } catch (pageErr) {
              console.warn(`Error extracting text on page ${pageNum}:`, pageErr);
              return '';
            }
          })()
        );
      }

      const pageTexts = await Promise.all(pageTextPromises);
      const combinedText = pageTexts.filter(Boolean).join('\n\n--- Page Break ---\n\n').trim();

      if (combinedText && combinedText.length >= 10) {
        const wordCount = combinedText.split(/\s+/).filter(Boolean).length;
        return {
          text: combinedText,
          pageCount: numPages,
          wordCount,
          characterCount: combinedText.length
        };
      }
    }
  } catch (browserErr) {
    console.warn('In-browser PDF extraction note, proceeding to server fallback:', browserErr);
  }

  // Second attempt: Fallback to server-side extraction
  try {
    return await extractViaServerFallback(arrayBuffer, fileName);
  } catch (serverErr: any) {
    console.error('All extraction attempts failed:', serverErr);
    throw new Error(
      serverErr?.message ||
        'Could not extract text from this document. Please ensure the file contains selectable text and is not password protected.'
    );
  }
}

