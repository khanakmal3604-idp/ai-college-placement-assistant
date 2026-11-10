import React, { useRef, useEffect, useState, useCallback } from 'react';

export type EditorLanguage = 'python' | 'java' | 'c' | 'sql';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language: EditorLanguage;
  placeholder?: string;
  rows?: number;
  readOnly?: boolean;
  className?: string;
}

const INDENT_STR = '    '; // 4 spaces per standard PEP8 & Java style guides

export const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  onChange,
  language,
  placeholder = 'Write your solution here...',
  rows = 12,
  readOnly = false,
  className = ''
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const [activeLine, setActiveLine] = useState<number>(1);

  // Sync scroll between textarea and line number gutter
  const handleScroll = useCallback(() => {
    if (textareaRef.current && gutterRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  }, []);

  // Update active line tracking based on cursor
  const updateActiveLine = useCallback(() => {
    if (!textareaRef.current) return;
    const pos = textareaRef.current.selectionStart || 0;
    const textBefore = value.slice(0, pos);
    const lineNumber = textBefore.split('\n').length;
    setActiveLine(lineNumber);
  }, [value]);

  useEffect(() => {
    updateActiveLine();
  }, [value, updateActiveLine]);

  // Total lines count
  const lineCount = Math.max(rows, value.split('\n').length);
  const linesArray = Array.from({ length: lineCount }, (_, i) => i + 1);

  // Helper to get current line and indent before cursor
  const getLineContext = (text: string, cursor: number) => {
    const textBefore = text.slice(0, cursor);
    const lastNewline = textBefore.lastIndexOf('\n');
    const lineStart = lastNewline === -1 ? 0 : lastNewline + 1;
    const lineContent = textBefore.slice(lineStart);
    
    // Find current line indentation
    const indentMatch = lineContent.match(/^(\s*)/);
    const currentIndent = indentMatch ? indentMatch[1] : '';

    // Next character after cursor
    const nextChar = text[cursor] || '';

    return {
      lineStart,
      lineContent,
      currentIndent,
      nextChar
    };
  };

  // Keyboard handler for automatic indentation, tab, and brace handling
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (readOnly) return;
    const textarea = textareaRef.current;
    if (!textarea) return;

    const { selectionStart, selectionEnd } = textarea;
    const { lineContent, currentIndent, nextChar } = getLineContext(value, selectionStart);

    // 1. TAB & SHIFT+TAB HANDLING
    if (e.key === 'Tab') {
      e.preventDefault();
      const scrollTop = textarea.scrollTop;

      if (e.shiftKey) {
        // Shift+Tab: Unindent
        if (selectionStart === selectionEnd) {
          // Single line unindent
          const textBeforeCursor = value.slice(0, selectionStart);
          const lastNewline = textBeforeCursor.lastIndexOf('\n');
          const lineStart = lastNewline === -1 ? 0 : lastNewline + 1;
          const nextNewline = value.indexOf('\n', selectionStart);
          const lineEnd = nextNewline === -1 ? value.length : nextNewline;
          const currentFullLine = value.slice(lineStart, lineEnd);

          const unindentedLine = currentFullLine.replace(/^ {1,4}/, '');
          const spacesRemoved = currentFullLine.length - unindentedLine.length;

          if (spacesRemoved > 0) {
            const newValue = value.slice(0, lineStart) + unindentedLine + value.slice(lineEnd);
            const newPos = Math.max(lineStart, selectionStart - spacesRemoved);
            onChange(newValue);
            requestAnimationFrame(() => {
              if (textareaRef.current) {
                textareaRef.current.selectionStart = newPos;
                textareaRef.current.selectionEnd = newPos;
                textareaRef.current.scrollTop = scrollTop;
              }
            });
          }
        } else {
          // Multiline selection unindent
          const textBeforeStart = value.slice(0, selectionStart);
          const startLineIndex = textBeforeStart.lastIndexOf('\n');
          const blockStart = startLineIndex === -1 ? 0 : startLineIndex + 1;

          const textUpToEnd = value.slice(0, selectionEnd);
          const endLineIndex = value.indexOf('\n', selectionEnd);
          const blockEnd = endLineIndex === -1 ? value.length : endLineIndex;

          const selectedBlock = value.slice(blockStart, blockEnd);
          const lines = selectedBlock.split('\n');
          let removedCharsFirstLine = 0;
          let totalRemovedChars = 0;

          const modifiedLines = lines.map((line, idx) => {
            const unindented = line.replace(/^ {1,4}/, '');
            const removed = line.length - unindented.length;
            if (idx === 0) removedCharsFirstLine = removed;
            totalRemovedChars += removed;
            return unindented;
          });

          const newValue = value.slice(0, blockStart) + modifiedLines.join('\n') + value.slice(blockEnd);
          const newStart = Math.max(blockStart, selectionStart - removedCharsFirstLine);
          const newEnd = Math.max(newStart, selectionEnd - totalRemovedChars);

          onChange(newValue);
          requestAnimationFrame(() => {
            if (textareaRef.current) {
              textareaRef.current.selectionStart = newStart;
              textareaRef.current.selectionEnd = newEnd;
              textareaRef.current.scrollTop = scrollTop;
            }
          });
        }
      } else {
        // Plain Tab: Indent
        if (selectionStart === selectionEnd) {
          // Insert 4 spaces at cursor
          const newValue = value.slice(0, selectionStart) + INDENT_STR + value.slice(selectionEnd);
          const newPos = selectionStart + INDENT_STR.length;
          onChange(newValue);
          requestAnimationFrame(() => {
            if (textareaRef.current) {
              textareaRef.current.selectionStart = newPos;
              textareaRef.current.selectionEnd = newPos;
              textareaRef.current.scrollTop = scrollTop;
            }
          });
        } else {
          // Multiline selection indent
          const textBeforeStart = value.slice(0, selectionStart);
          const startLineIndex = textBeforeStart.lastIndexOf('\n');
          const blockStart = startLineIndex === -1 ? 0 : startLineIndex + 1;

          const endLineIndex = value.indexOf('\n', selectionEnd);
          const blockEnd = endLineIndex === -1 ? value.length : endLineIndex;

          const selectedBlock = value.slice(blockStart, blockEnd);
          const lines = selectedBlock.split('\n');
          const modifiedLines = lines.map((l) => INDENT_STR + l);

          const newValue = value.slice(0, blockStart) + modifiedLines.join('\n') + value.slice(blockEnd);
          const newStart = selectionStart + INDENT_STR.length;
          const newEnd = selectionEnd + (INDENT_STR.length * lines.length);

          onChange(newValue);
          requestAnimationFrame(() => {
            if (textareaRef.current) {
              textareaRef.current.selectionStart = newStart;
              textareaRef.current.selectionEnd = newEnd;
              textareaRef.current.scrollTop = scrollTop;
            }
          });
        }
      }
      return;
    }

    // 2. ENTER KEY AUTOMATIC INDENTATION
    if (e.key === 'Enter') {
      e.preventDefault();
      const scrollTop = textarea.scrollTop;
      const cleanLine = lineContent.trimEnd();

      if (language === 'python') {
        // Python indentation rules
        // Strip comments to check if line ends with colon ':'
        const withoutComment = cleanLine.split('#')[0].trimEnd();
        const opensBlock = withoutComment.endsWith(':');

        let nextIndent = currentIndent;
        if (opensBlock) {
          nextIndent += INDENT_STR;
        }

        const insertText = '\n' + nextIndent;
        const newValue = value.slice(0, selectionStart) + insertText + value.slice(selectionEnd);
        const newPos = selectionStart + insertText.length;

        onChange(newValue);
        requestAnimationFrame(() => {
          if (textareaRef.current) {
            textareaRef.current.selectionStart = newPos;
            textareaRef.current.selectionEnd = newPos;
            textareaRef.current.scrollTop = scrollTop;
          }
        });
        return;
      }

      if (language === 'java' || language === 'c') {
        // Java and C indentation rules
        const opensBrace = cleanLine.endsWith('{');
        const isBetweenBraces = cleanLine.endsWith('{') && nextChar === '}';

        if (isBetweenBraces) {
          // User presses Enter between { and } e.g. "if (c) {|}"
          // Result:
          // if (c) {
          //     |
          // }
          const middleIndent = currentIndent + INDENT_STR;
          const insertText = '\n' + middleIndent + '\n' + currentIndent;
          const newValue = value.slice(0, selectionStart) + insertText + value.slice(selectionEnd);
          const newPos = selectionStart + 1 + middleIndent.length;

          onChange(newValue);
          requestAnimationFrame(() => {
            if (textareaRef.current) {
              textareaRef.current.selectionStart = newPos;
              textareaRef.current.selectionEnd = newPos;
              textareaRef.current.scrollTop = scrollTop;
            }
          });
          return;
        }

        let nextIndent = currentIndent;
        if (opensBrace) {
          nextIndent += INDENT_STR;
        }

        const insertText = '\n' + nextIndent;
        const newValue = value.slice(0, selectionStart) + insertText + value.slice(selectionEnd);
        const newPos = selectionStart + insertText.length;

        onChange(newValue);
        requestAnimationFrame(() => {
          if (textareaRef.current) {
            textareaRef.current.selectionStart = newPos;
            textareaRef.current.selectionEnd = newPos;
            textareaRef.current.scrollTop = scrollTop;
          }
        });
        return;
      }

      // SQL and default: preserve current line indentation
      const insertText = '\n' + currentIndent;
      const newValue = value.slice(0, selectionStart) + insertText + value.slice(selectionEnd);
      const newPos = selectionStart + insertText.length;

      onChange(newValue);
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = newPos;
          textareaRef.current.selectionEnd = newPos;
          textareaRef.current.scrollTop = scrollTop;
        }
      });
      return;
    }

    // 3. AUTO-CLOSING BRACKETS & QUOTES (Convenient IDE polishing)
    const pairs: Record<string, string> = {
      '(': ')',
      '[': ']',
      '{': '}',
      '"': '"',
      "'": "'"
    };

    if (pairs[e.key]) {
      const closing = pairs[e.key];
      // If typing quote and already immediately before closing quote, just skip
      if ((e.key === '"' || e.key === "'") && nextChar === e.key) {
        e.preventDefault();
        const newPos = selectionStart + 1;
        textarea.selectionStart = newPos;
        textarea.selectionEnd = newPos;
        return;
      }

      // If text selected, wrap selection in brackets
      if (selectionStart !== selectionEnd) {
        e.preventDefault();
        const selected = value.slice(selectionStart, selectionEnd);
        const newValue = value.slice(0, selectionStart) + e.key + selected + closing + value.slice(selectionEnd);
        onChange(newValue);
        requestAnimationFrame(() => {
          if (textareaRef.current) {
            textareaRef.current.selectionStart = selectionStart + 1;
            textareaRef.current.selectionEnd = selectionEnd + 1;
          }
        });
        return;
      }

      // Auto-insert closing quote/bracket
      e.preventDefault();
      const newValue = value.slice(0, selectionStart) + e.key + closing + value.slice(selectionEnd);
      onChange(newValue);
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = selectionStart + 1;
          textareaRef.current.selectionEnd = selectionStart + 1;
        }
      });
      return;
    }

    // Skip over closing brackets if typed manually
    if ((e.key === ')' || e.key === ']' || e.key === '}') && nextChar === e.key) {
      e.preventDefault();
      const newPos = selectionStart + 1;
      textarea.selectionStart = newPos;
      textarea.selectionEnd = newPos;
      return;
    }

    // Handle backspacing on empty pair
    if (e.key === 'Backspace' && selectionStart === selectionEnd && selectionStart > 0) {
      const prevChar = value[selectionStart - 1];
      if (pairs[prevChar] === nextChar) {
        e.preventDefault();
        const newValue = value.slice(0, selectionStart - 1) + value.slice(selectionStart + 1);
        onChange(newValue);
        requestAnimationFrame(() => {
          if (textareaRef.current) {
            textareaRef.current.selectionStart = selectionStart - 1;
            textareaRef.current.selectionEnd = selectionStart - 1;
          }
        });
        return;
      }
    }
  };

  const getLanguageColor = () => {
    switch (language) {
      case 'python':
        return 'text-emerald-400';
      case 'java':
        return 'text-amber-400';
      case 'c':
        return 'text-blue-400';
      case 'sql':
        return 'text-cyan-400';
      default:
        return 'text-emerald-400';
    }
  };

  return (
    <div className={`relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 shadow-inner ${className}`}>
      {/* Editor Header Bar */}
      <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400 font-mono">
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
          <span className="font-semibold text-slate-300">
            solution.{language === 'python' ? 'py' : language === 'java' ? 'java' : language === 'c' ? 'c' : 'sql'}
          </span>
          <span className="text-[10px] text-slate-500">·</span>
          <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">{language}</span>
        </div>
        <div className="flex items-center space-x-3 text-[11px] text-slate-400">
          <span>Ln {activeLine}, Col {(textareaRef.current?.selectionStart || 0) - (value.lastIndexOf('\n', (textareaRef.current?.selectionStart || 0) - 1) + 1) + 1}</span>
          <span className="text-slate-600">|</span>
          <span>Tab: 4 spaces</span>
        </div>
      </div>

      {/* Editor Main Content: Gutter + Textarea */}
      <div className="relative flex min-h-[220px]">
        {/* Line Numbers Gutter */}
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="w-12 py-4 select-none bg-slate-950/80 border-r border-slate-800/80 text-right pr-3 font-mono text-xs leading-relaxed text-slate-600 overflow-hidden shrink-0"
        >
          {linesArray.map((lineNum) => (
            <div
              key={lineNum}
              className={`${
                lineNum === activeLine ? 'text-blue-400 font-bold bg-blue-500/10 -mr-3 pr-3 rounded-l' : ''
              }`}
            >
              {lineNum}
            </div>
          ))}
        </div>

        {/* Core Code Textarea */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onKeyUp={updateActiveLine}
          onClick={updateActiveLine}
          onScroll={handleScroll}
          rows={rows}
          readOnly={readOnly}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          placeholder={placeholder}
          className={`flex-1 p-4 bg-transparent ${getLanguageColor()} font-mono text-xs leading-relaxed focus:outline-none resize-y selection:bg-blue-600/40 tab-size-4`}
          style={{ tabSize: 4 }}
        />
      </div>
    </div>
  );
};
