import React, { useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { Loader2 } from 'lucide-react';
import { getLanguage } from '../../shared/languages.js';
import { useApp } from '../context/AppContext.jsx';

export function CodeEditor({
  value,
  onChange,
  language = 'python',
  readOnly = false,
  height = '340px',
  highlightedLine = null,
  fontSizeOverride = null,
  onEditorMount = null,
}) {
  const { settings } = useApp();
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const decorationsRef = useRef([]);

  const langMeta = getLanguage(language);
  const monacoLang = langMeta ? langMeta.monacoId : 'plaintext';
  const themeName = settings.theme === 'dark' ? 'codeconvert-dark' : 'codeconvert-light';

  const handleMount = (editor, monacoInstance) => {
    editorRef.current = editor;
    monacoRef.current = monacoInstance;

    // Ensure JS/TS snippets never display noisy unresolved-module squiggles
    try {
      monacoInstance.languages.typescript?.javascriptDefaults?.setDiagnosticsOptions({
        noSemanticValidation: true,
        noSyntaxValidation: true,
      });
      monacoInstance.languages.typescript?.typescriptDefaults?.setDiagnosticsOptions({
        noSemanticValidation: true,
        noSyntaxValidation: true,
      });
    } catch {
      // safe no-op
    }

    if (onEditorMount) {
      onEditorMount(editor, monacoInstance);
    }
  };

  // Highlight selected line cleanly (used by Code Explainer)
  useEffect(() => {
    const editor = editorRef.current;
    const monacoInstance = monacoRef.current;
    if (!editor || !monacoInstance) return;

    if (highlightedLine && Number.isInteger(highlightedLine) && highlightedLine > 0) {
      decorationsRef.current = editor.deltaDecorations(decorationsRef.current, [
        {
          range: new monacoInstance.Range(highlightedLine, 1, highlightedLine, 1),
          options: {
            isWholeLine: true,
            className: 'cc-highlighted-line',
          },
        },
      ]);
      editor.revealLineInCenterIfOutsideViewport(highlightedLine);
    } else {
      decorationsRef.current = editor.deltaDecorations(decorationsRef.current, []);
    }
  }, [highlightedLine, value]);

  return (
    <div style={{ width: '100%', height, position: 'relative' }}>
      <Editor
        height={height}
        language={monacoLang}
        theme={themeName}
        value={value}
        onChange={readOnly ? undefined : (val) => onChange?.(val ?? '')}
        onMount={handleMount}
        loading={
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              height: '100%',
              color: 'var(--text-muted)',
              fontSize: '0.85rem',
            }}
          >
            <Loader2 size={18} className="spin" />
            <span>Initializing Monaco Editor...</span>
          </div>
        }
        options={{
          readOnly,
          fontSize: fontSizeOverride ?? settings.fontSize,
          fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
          fontLigatures: true,
          wordWrap: settings.wordWrap,
          minimap: { enabled: settings.minimap },
          tabSize: settings.tabSize,
          lineNumbers: settings.lineNumbers,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          smoothScrolling: true,
          padding: { top: 12, bottom: 12 },
          renderLineHighlight: readOnly ? 'none' : 'line',
          bracketPairColorization: { enabled: true },
          folding: true,
          cursorBlinking: 'smooth',
          overviewRulerBorder: false,
          scrollbar: {
            verticalScrollbarSize: 8,
            horizontalScrollbarSize: 8,
          },
        }}
      />
    </div>
  );
}
