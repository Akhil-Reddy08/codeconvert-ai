import { loader } from '@monaco-editor/react';
import * as monaco from 'monaco-editor';
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';

let configured = false;

/**
 * Bundles Monaco locally via Vite so syntax highlighting works reliably for all
 * 13 supported languages even offline or behind strict corporate networks.
 * Styled with custom CODECONVERT AI Obsidian Gold & Warm Porcelain themes.
 */
export function initMonaco() {
  if (configured) return;
  configured = true;

  self.MonacoEnvironment = {
    getWorker() {
      return new editorWorker();
    },
  };

  loader.config({ monaco });

  // Luxury Black & Metallic Gold IDE theme
  monaco.editor.defineTheme('codeconvert-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '68655E', fontStyle: 'italic' },
      { token: 'keyword', foreground: 'F5D77A', fontStyle: 'bold' },
      { token: 'string', foreground: 'C4D0C2' },
      { token: 'number', foreground: 'D4AF37' },
      { token: 'type', foreground: 'E2C478' },
      { token: 'type.identifier', foreground: 'E2C478' },
      { token: 'identifier', foreground: 'EFECE6' },
      { token: 'delimiter', foreground: '8E8B84' },
      { token: 'operator', foreground: 'C9A23F' },
      { token: 'preprocessor', foreground: 'B8962E' },
    ],
    colors: {
      'editor.background': '#0B0B0C',
      'editor.foreground': '#EFECE6',
      'editorLineNumber.foreground': '#4A4843',
      'editorLineNumber.activeForeground': '#D4AF37',
      'editor.lineHighlightBackground': '#141310',
      'editor.lineHighlightBorder': '#D4AF3718',
      'editor.selectionBackground': '#D4AF3738',
      'editor.inactiveSelectionBackground': '#D4AF371E',
      'editorCursor.foreground': '#F5D77A',
      'editorIndentGuide.background': '#1E1D19',
      'editorIndentGuide.activeBackground': '#D4AF3744',
      'editorWidget.background': '#131314',
      'editorWidget.border': '#D4AF3733',
      'editorSuggestWidget.selectedBackground': '#D4AF3728',
      'scrollbarSlider.background': '#D4AF3722',
      'scrollbarSlider.hoverBackground': '#D4AF3748',
      'scrollbarSlider.activeBackground': '#D4AF3766',
    },
  });

  // Apple Titanium Porcelain & Bronze Gold light IDE theme
  monaco.editor.defineTheme('codeconvert-light', {
    base: 'vs',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '7A7872', fontStyle: 'italic' },
      { token: 'keyword', foreground: '8A6508', fontStyle: 'bold' },
      { token: 'string', foreground: '2F5D4A' },
      { token: 'number', foreground: '9A6B06' },
      { token: 'type', foreground: '5B5240' },
      { token: 'identifier', foreground: '181818' },
      { token: 'delimiter', foreground: '6E6C66' },
    ],
    colors: {
      'editor.background': '#FCFBFA',
      'editor.foreground': '#181818',
      'editorLineNumber.foreground': '#A5A29A',
      'editorLineNumber.activeForeground': '#9A7209',
      'editor.lineHighlightBackground': '#F4F1E8',
      'editor.selectionBackground': '#D4AF3736',
      'editorCursor.foreground': '#9A7209',
      'editorIndentGuide.background': '#EAE7DF',
    },
  });
}

export { monaco };
