import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Loader2,
  Maximize2,
  RefreshCw,
  Settings,
  Terminal,
  X,
  XCircle,
} from 'lucide-react';
import { getLanguage } from '../../shared/languages.js';
import { copyToClipboard, downloadCodeFile } from '../utils/download.js';
import { useApp } from '../context/AppContext.jsx';
import { CodeEditor } from './CodeEditor.jsx';
import { LanguageIcon } from './LanguageIcon.jsx';

export function OutputPanel({
  result,
  isConverting = false,
  onRegenerate,
  height = '340px',
  baseFileName = 'converted',
}) {
  const { notify } = useApp();
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showDetails, setShowDetails] = useState(true);

  const lang = getLanguage(result.targetLanguage);
  const hasCode = Boolean(result.code && result.code.trim());
  const status = isConverting ? 'converting' : result.status;

  const handleCopy = async () => {
    if (!hasCode) return;
    try {
      await copyToClipboard(result.code);
      setCopied(true);
      notify(`Copied ${lang?.name || result.targetLanguage} code to clipboard.`, 'success');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      notify('Unable to copy code to clipboard.', 'error');
    }
  };

  const handleDownload = () => {
    if (!hasCode) return;
    const file = downloadCodeFile(result.code, result.targetLanguage, baseFileName);
    notify(`Downloaded ${file}`, 'success');
  };

  const statusBadge = () => {
    if (isConverting) {
      return (
        <span className="badge badge-info">
          <Loader2 size={12} className="spin" /> Converting...
        </span>
      );
    }
    if (status === 'success') {
      return (
        <span className="badge badge-success">
          <CheckCircle2 size={12} /> Success
        </span>
      );
    }
    if (status === 'warning') {
      return (
        <span className="badge badge-warning">
          <AlertTriangle size={12} /> {result.mode === 'demo' ? 'Demo Match' : 'Warning'}
        </span>
      );
    }
    return (
      <span className="badge badge-error">
        <XCircle size={12} /> Error
      </span>
    );
  };

  const hasMetadata =
    result.summary ||
    (result.explanations && result.explanations.length > 0) ||
    (result.warnings && result.warnings.length > 0) ||
    (result.unconvertible && result.unconvertible.length > 0) ||
    result.expectedOutput;

  return (
    <>
      <div className={`output-panel status-${isConverting ? 'converting' : status}`}>
        {/* Header */}
        <div className="output-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0, flexWrap: 'wrap' }}>
            <LanguageIcon langId={result.targetLanguage} size={26} />
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>{lang?.name || result.targetLanguage}</span>
                <span className="mono muted" style={{ fontSize: '0.73rem' }}>
                  {result.fileName || lang?.fileName}
                </span>
                {statusBadge()}
                {!isConverting && result.durationMs !== undefined && (
                  <span className="muted mono" style={{ fontSize: '0.68rem' }}>
                    {result.durationMs < 1 ? '<1ms' : `${result.durationMs}ms`}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="output-actions">
            <button
              type="button"
              className="btn btn-ghost btn-icon btn-sm"
              onClick={handleCopy}
              disabled={!hasCode || isConverting}
              title={`Copy ${lang?.name || ''} code`}
              aria-label={`Copy ${lang?.name || ''} code`}
            >
              {copied ? <Check size={15} style={{ color: 'var(--success)' }} /> : <Copy size={15} />}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-icon btn-sm"
              onClick={handleDownload}
              disabled={!hasCode || isConverting}
              title={`Download ${result.fileName || lang?.extension}`}
              aria-label={`Download ${lang?.name || ''} file`}
            >
              <Download size={15} />
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-icon btn-sm"
              onClick={() => setExpanded(true)}
              disabled={!hasCode || isConverting}
              title="Expand editor"
              aria-label={`Expand ${lang?.name || ''} editor`}
            >
              <Maximize2 size={15} />
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-icon btn-sm"
              onClick={() => onRegenerate?.(result.targetLanguage)}
              disabled={isConverting}
              title={`Regenerate ${lang?.name || ''} conversion`}
              aria-label={`Regenerate ${lang?.name || ''} conversion`}
            >
              <RefreshCw size={15} className={isConverting ? 'spin' : ''} />
            </button>
          </div>
        </div>

        {/* Body */}
        {isConverting ? (
          <div
            style={{
              height,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              background: 'var(--bg-input)',
              padding: 24,
            }}
          >
            <Loader2 size={26} className="spin" style={{ color: 'var(--accent-purple)' }} />
            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
              Translating to {lang?.name || result.targetLanguage}...
            </div>
            <div className="muted" style={{ fontSize: '0.78rem', textAlign: 'center', maxWidth: 320 }}>
              Preserving control flow, types, imports, and entry point.
            </div>
          </div>
        ) : status === 'error' || !hasCode ? (
          <div
            style={{
              minHeight: 220,
              padding: 22,
              background: 'var(--bg-input)',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              justifyContent: 'center',
            }}
          >
            <div className="banner banner-error">
              <XCircle size={18} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <strong>{result.summary || `Conversion to ${lang?.name || result.targetLanguage} failed.`}</strong>
                {(result.errors || []).map((errMsg, idx) => (
                  <span key={idx} style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                    {errMsg}
                  </span>
                ))}
              </div>
            </div>

            {result.warnings?.length > 0 && (
              <div className="banner banner-warning">
                <AlertTriangle size={16} />
                <div style={{ fontSize: '0.79rem', color: 'var(--text-secondary)' }}>
                  {result.warnings.join(' ')}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onRegenerate?.(result.targetLanguage)}
              >
                <RefreshCw size={14} /> Retry {lang?.name}
              </button>
              {result.errorCode === 'AI_NOT_CONFIGURED' && (
                <>
                  <Link to="/examples" className="btn btn-primary btn-sm">
                    Browse Demo Examples
                  </Link>
                  <Link to="/settings" className="btn btn-secondary btn-sm">
                    <Settings size={14} /> API Setup Guide
                  </Link>
                </>
              )}
            </div>
          </div>
        ) : (
          <CodeEditor
            value={result.code}
            language={result.targetLanguage}
            readOnly
            height={height}
          />
        )}

        {/* Collapsible Notes / Warnings / Expected Output */}
        {!isConverting && status !== 'error' && hasMetadata && (
          <div className="output-details">
            <button
              type="button"
              onClick={() => setShowDetails((s) => !s)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                background: 'none',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                fontSize: '0.78rem',
                fontWeight: 600,
                color: 'var(--text-secondary)',
              }}
            >
              <span>Conversion Notes, Warnings &amp; Expected Output</span>
              {showDetails ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>

            {showDetails && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                {result.summary && (
                  <p style={{ color: 'var(--text-primary)', lineHeight: 1.45 }}>{result.summary}</p>
                )}

                {result.warnings?.length > 0 && (
                  <div className="banner banner-warning" style={{ padding: '9px 12px' }}>
                    <AlertTriangle size={15} />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3, fontSize: '0.77rem' }}>
                      {result.warnings.map((w, idx) => (
                        <span key={idx}>{w}</span>
                      ))}
                    </div>
                  </div>
                )}

                {result.unconvertible?.length > 0 && (
                  <div className="banner banner-error" style={{ padding: '9px 12px' }}>
                    <XCircle size={15} />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3, fontSize: '0.77rem' }}>
                      <strong>Could not convert 1:1:</strong>
                      {result.unconvertible.map((u, idx) => (
                        <span key={idx}>{u}</span>
                      ))}
                    </div>
                  </div>
                )}

                {result.explanations?.length > 0 && (
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: 18,
                      color: 'var(--text-secondary)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 3,
                      lineHeight: 1.45,
                      fontSize: '0.77rem',
                    }}
                  >
                    {result.explanations.map((line, idx) => (
                      <li key={idx}>{line}</li>
                    ))}
                  </ul>
                )}

                {result.expectedOutput && (
                  <div
                    style={{
                      borderRadius: 9,
                      border: '1px solid var(--border-subtle)',
                      background: 'var(--bg-input)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '5px 10px',
                        fontSize: '0.71rem',
                        fontWeight: 600,
                        color: 'var(--text-muted)',
                        borderBottom: '1px solid var(--border-subtle)',
                      }}
                    >
                      <Terminal size={12} /> Expected Output (static analysis)
                    </div>
                    <pre
                      style={{
                        margin: 0,
                        padding: '8px 10px',
                        fontSize: '0.75rem',
                        color: 'var(--success)',
                        overflowX: 'auto',
                        lineHeight: 1.45,
                      }}
                    >
                      {result.expectedOutput}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Expanded Fullscreen Editor Modal */}
      <AnimatePresence>
        {expanded && hasCode && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setExpanded(false)}
          >
            <motion.div
              className="modal-panel modal-xl"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <LanguageIcon langId={result.targetLanguage} size={28} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                      {lang?.name} — {result.fileName || lang?.fileName}
                    </div>
                    <div className="muted" style={{ fontSize: '0.74rem' }}>
                      {result.mode === 'demo' ? 'Local Demo Mode (verified example)' : result.provider || 'AI Output'}
                    </div>
                  </div>
                  {statusBadge()}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleCopy}>
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? 'Copied' : 'Copy Code'}
                  </button>
                  <button type="button" className="btn btn-primary btn-sm" onClick={handleDownload}>
                    <Download size={14} /> Download {lang?.extension}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon btn-sm"
                    aria-label="Close expanded editor"
                    onClick={() => setExpanded(false)}
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>
              <div style={{ flex: 1, minHeight: 0 }}>
                <CodeEditor value={result.code} language={result.targetLanguage} readOnly height="100%" />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
