import * as pdfjsLib from 'pdfjs-dist';

// Configure the worker source using a reliable CDN matching pdfjs-dist
try {
  if (typeof window !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version || '4.10.38'}/pdf.worker.min.mjs`;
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
 * Reads a PDF File or ArrayBuffer in-browser and extracts its selectable plain text.
 */
export async function extractTextFromPdf(fileOrBuffer: File | ArrayBuffer): Promise<ExtractedPdfResult> {
  let arrayBuffer: ArrayBuffer;
  
  if (fileOrBuffer instanceof File) {
    if (!fileOrBuffer.name.toLowerCase().endsWith('.pdf') && fileOrBuffer.type !== 'application/pdf') {
      throw new Error('Please select a valid PDF document (.pdf).');
    }
    arrayBuffer = await fileOrBuffer.arrayBuffer();
  } else {
    arrayBuffer = fileOrBuffer;
  }

  if (!arrayBuffer || arrayBuffer.byteLength === 0) {
    throw new Error('The selected PDF file is empty (0 bytes).');
  }

  const typedArray = new Uint8Array(arrayBuffer);

  const loadingTask = pdfjsLib.getDocument({
    data: typedArray,
    useWorkerFetch: false,
    useSystemFonts: true,
    disableFontFace: true
  });

  const pdf = await loadingTask.promise;
  const numPages = pdf.numPages;

  if (numPages === 0) {
    throw new Error('The uploaded PDF contains no pages.');
  }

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
              const currentY = 'transform' in item && Array.isArray((item as any).transform) 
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

  if (!combinedText || combinedText.length < 5) {
    throw new Error('No selectable text could be extracted from this PDF. It may be a scanned image or protected.');
  }

  const wordCount = combinedText.split(/\s+/).filter(Boolean).length;

  return {
    text: combinedText,
    pageCount: numPages,
    wordCount,
    characterCount: combinedText.length
  };
}
