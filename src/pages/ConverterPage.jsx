import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCheck,
  ClipboardPaste,
  Columns2,
  FileCode2,
  LayoutGrid,
  Loader2,
  Search,
  Sparkles,
  Square,
  Trash2,
  Wand2,
  XCircle,
} from 'lucide-react';
import { DEFAULT_TARGET_LANGUAGES, getLanguage, LANGUAGES } from '../../shared/languages.js';
import { detectLanguage } from '../../shared/detectLanguage.js';
import { EXAMPLE_PROGRAMS } from '../../shared/examples.js';
import { convertCodeTargets } from '../services/api.js';
import { copyToClipboard } from '../utils/download.js';
import { useApp } from '../context/AppContext.jsx';
import { CodeEditor } from '../components/CodeEditor.jsx';
import { LanguageIcon } from '../components/LanguageIcon.jsx';
import { OutputPanel } from '../components/OutputPanel.jsx';

const TARGET_PRESETS = [
  { id: 'default', label: 'C + C++', targets: ['c', 'cpp'] },
  { id: 'systems', label: 'Systems', targets: ['c', 'cpp', 'rust', 'go'] },
  { id: 'web', label: 'Web', targets: ['javascript', 'typescript', 'php', 'python'] },
  { id: 'jvm', label: 'JVM / Mobile', targets: ['java', 'kotlin', 'swift', 'csharp'] },
];

export function ConverterPage() {
  const {
    settings,
    health,
    converterDraft,
    setConverterDraft,
    setExplainerDraft,
    addHistoryEntry,
    notify,
  } = useApp();

  const navigate = useNavigate();
  const [targetSearch, setTargetSearch] = useState('');
  const [viewMode, setViewMode] = useState(settings.defaultOutputView || 'grid');
  const [activeTab, setActiveTab] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [convertingTargets, setConvertingTargets] = useState(() => new Set());
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [globalError, setGlobalError] = useState(null);
  const [sampleMenuOpen, setSampleMenuOpen] = useState(false);

  const sampleMenuRef = useRef(null);
  const abortRef = useRef(null);

  const { code, sourceLanguage, targetLanguages, exampleId, results, lastRunMeta } = converterDraft;

  // Live client-side auto-detection
  const detection = useMemo(() => detectLanguage(code), [code]);
  const effectiveSourceLang = sourceLanguage === 'auto' ? detection.languageId || 'python' : sourceLanguage;

  // Close sample dropdown when clicking outside
  useEffect(() => {
    const onClick = (e) => {
      if (sampleMenuRef.current && !sampleMenuRef.current.contains(e.target)) {
        setSampleMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  // Keep active tab valid when results change
  useEffect(() => {
    if (results.length === 0) {
      setActiveTab(null);
    } else if (!activeTab || !results.some((r) => r.targetLanguage === activeTab)) {
      setActiveTab(results[0].targetLanguage);
    }
  }, [results, activeTab]);

  // Filtered target language list
  const filteredTargets = useMemo(() => {
    const q = targetSearch.trim().toLowerCase();
    if (!q) return LANGUAGES;
    return LANGUAGES.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.id.toLowerCase().includes(q) ||
        l.extension.toLowerCase().includes(q)
    );
  }, [targetSearch]);

  const setCode = (nextCode) => {
    setConverterDraft((prev) => ({
      ...prev,
      code: nextCode,
      // Retain exampleId only if edited code matches or stays intact; backend also re-verifies fingerprint
    }));
  };

  const setSourceLanguage = (nextLang) => {
    setConverterDraft((prev) => ({ ...prev, sourceLanguage: nextLang }));
  };

  const toggleTarget = (langId) => {
    setConverterDraft((prev) => {
      const exists = prev.targetLanguages.includes(langId);
      const next = exists
        ? prev.targetLanguages.filter((id) => id !== langId)
        : [...prev.targetLanguages, langId];
      return { ...prev, targetLanguages: next };
    });
  };

  const selectAllTargets = () => {
    setConverterDraft((prev) => ({ ...prev, targetLanguages: LANGUAGES.map((l) => l.id) }));
  };

  const clearTargets = () => {
    setConverterDraft((prev) => ({ ...prev, targetLanguages: [] }));
  };

  const applyPreset = (targets) => {
    setConverterDraft((prev) => ({ ...prev, targetLanguages: [...targets] }));
  };

  const loadSample = (exampleObj) => {
    const chosen = exampleObj || EXAMPLE_PROGRAMS[Math.floor(Math.random() * EXAMPLE_PROGRAMS.length)];
    const langId = sourceLanguage === 'auto' ? 'python' : sourceLanguage;
    const snippet = chosen.code[langId] || chosen.code.python;
    setConverterDraft((prev) => ({
      ...prev,
      code: snippet,
      exampleId: chosen.id,
      results: [],
      lastRunMeta: null,
    }));
    setSampleMenuOpen(false);
    setGlobalError(null);
    notify(`Loaded "${chosen.title}" (${getLanguage(langId)?.name || 'Python'}).`, 'info', 'Sample Loaded');
  };

  const handlePaste = async () => {
    try {
      if (!navigator.clipboard?.readText) {
        notify('Clipboard read permission unavailable in this browser. Use Ctrl+V inside the editor.', 'warning');
        return;
      }
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        notify('Your clipboard is empty.', 'warning');
        return;
      }
      setConverterDraft((prev) => ({ ...prev, code: text, exampleId: null }));
      setGlobalError(null);
      notify('Pasted code from clipboard.', 'success');
    } catch {
      notify('Clipboard access blocked. Paste directly into the editor with Ctrl+V.', 'warning');
    }
  };

  const handleClear = () => {
    setConverterDraft((prev) => ({
      ...prev,
      code: '',
      exampleId: null,
      results: [],
      lastRunMeta: null,
    }));
    setGlobalError(null);
    notify('Editor cleared.', 'info');
  };

  const runConversion = useCallback(
    async (targetsOverride = null) => {
      const requestedTargets = targetsOverride || targetLanguages;
      setGlobalError(null);

      if (!code.trim()) {
        const msg = 'Please enter or paste source code before converting.';
        setGlobalError(msg);
        notify(msg, 'warning', 'Empty Input');
        return;
      }

      if (!requestedTargets || requestedTargets.length === 0) {
        const msg = 'Select at least one target programming language.';
        setGlobalError(msg);
        notify(msg, 'warning', 'No Target Selected');
        return;
      }

      if (abortRef.current) {
        abortRef.current.abort();
      }
      const controller = new AbortController();
      abortRef.current = controller;

      const isSingleRegen = Boolean(targetsOverride && targetsOverride.length === 1);
      setIsRunning(true);
      setProgress({ done: 0, total: requestedTargets.length });
      setConvertingTargets(new Set(requestedTargets));

      // Seed ordered placeholders immediately so users see every panel spinning live
      if (!isSingleRegen) {
        setConverterDraft((prev) => ({
          ...prev,
          results: requestedTargets.map((langId) => ({
            targetLanguage: langId,
            targetName: getLanguage(langId)?.name || langId,
            fileName: getLanguage(langId)?.fileName || `${langId}.txt`,
            status: 'converting',
            code: '',
          })),
        }));
      }

      const collected = [];
      let completedCount = 0;
      let resolvedSource = sourceLanguage === 'auto' ? detection.languageId : sourceLanguage;
      let runMode = health.aiConfigured ? 'ai' : 'demo';
      let runProvider = health.providerLabel || null;

      try {
        // Dispatch per target in parallel with concurrency of 3 so panels stream in smoothly
        const queue = [...requestedTargets];
        const workerCount = Math.min(3, queue.length);

        const worker = async () => {
          while (queue.length > 0 && !controller.signal.aborted) {
            const langId = queue.shift();
            if (!langId) break;
            try {
              const res = await convertCodeTargets({
                code,
                sourceLanguage,
                targetLanguages: [langId],
                options: {
                  preserveComments: settings.preserveComments,
                  includeIdioms: settings.includeIdioms,
                },
                exampleId,
                signal: controller.signal,
              });

              runMode = res.mode || runMode;
              runProvider = res.provider || runProvider;
              if (res.sourceLanguage?.resolved) {
                resolvedSource = res.sourceLanguage.resolved;
              }
              const item = res.results?.[0];
              if (item) {
                collected.push(item);
                setConverterDraft((prev) => ({
                  ...prev,
                  results: prev.results.some((r) => r.targetLanguage === langId)
                    ? prev.results.map((r) => (r.targetLanguage === langId ? item : r))
                    : [...prev.results, item],
                }));
              }
            } catch (err) {
              if (err?.name === 'AbortError') return;
              const failItem = {
                targetLanguage: langId,
                targetName: getLanguage(langId)?.name || langId,
                fileName: getLanguage(langId)?.fileName,
                status: 'error',
                mode: runMode,
                code: '',
                summary: `Conversion to ${getLanguage(langId)?.name || langId} failed.`,
                errors: [err?.message || 'Network or server error occurred.'],
                warnings: [],
                explanations: [],
                unconvertible: [],
              };
              collected.push(failItem);
              setConverterDraft((prev) => ({
                ...prev,
                results: prev.results.some((r) => r.targetLanguage === langId)
                  ? prev.results.map((r) => (r.targetLanguage === langId ? failItem : r))
                  : [...prev.results, failItem],
              }));
            } finally {
              completedCount += 1;
              setProgress({ done: completedCount, total: requestedTargets.length });
              setConvertingTargets((prev) => {
                const next = new Set(prev);
                next.delete(langId);
                return next;
              });
            }
          }
        };

        await Promise.all(Array.from({ length: workerCount }, () => worker()));

        if (controller.signal.aborted) return;

        // Re-save full run to metadata & history
        const okCount = collected.filter((r) => r.status === 'success' || r.status === 'warning').length;
        const failCount = collected.length - okCount;

        setConverterDraft((prev) => ({
          ...prev,
          lastRunMeta: {
            timestamp: new Date().toISOString(),
            mode: runMode,
            provider: runProvider,
            resolvedSource,
            okCount,
            failCount,
          },
        }));

        if (!isSingleRegen && collected.length > 0) {
          addHistoryEntry({
            sourceLanguage: resolvedSource || 'auto',
            targetLanguages: requestedTargets,
            sourceCode: code,
            mode: runMode,
            status: failCount === 0 ? 'success' : okCount > 0 ? 'warning' : 'error',
            succeeded: okCount,
            failed: failCount,
            exampleId: exampleId || null,
            outputs: collected.map((c) => ({
              targetLanguage: c.targetLanguage,
              status: c.status,
              code: c.code,
              summary: c.summary,
              warnings: c.warnings || [],
              errors: c.errors || [],
              expectedOutput: c.expectedOutput || '',
            })),
          });
        }

        if (failCount === 0) {
          notify(
            `Converted to ${okCount} language${okCount > 1 ? 's' : ''}${runMode === 'demo' ? ' (Local Demo Mode)' : ''}.`,
            runMode === 'demo' ? 'warning' : 'success',
            isSingleRegen ? 'Regenerated' : 'Conversion Complete'
          );
        } else if (okCount > 0) {
          notify(`${okCount} succeeded, ${failCount} failed. Review the error panel(s) for details.`, 'warning', 'Partial Conversion');
        } else {
          const firstErr = collected[0]?.errors?.[0] || 'Conversion failed.';
          setGlobalError(firstErr);
          notify(firstErr, 'error', 'Conversion Unavailable');
        }
      } finally {
        setIsRunning(false);
        setConvertingTargets(new Set());
      }
    },
    [
      addHistoryEntry,
      code,
      detection.languageId,
      exampleId,
      health.aiConfigured,
      health.providerLabel,
      notify,
      setConverterDraft,
      settings.includeIdioms,
      settings.preserveComments,
      sourceLanguage,
      targetLanguages,
    ]
  );

  // Page-specific shortcuts: Ctrl+Enter (Convert) & Ctrl+Shift+C (Copy active output)
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (!isRunning) runConversion();
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'c') {
        const target =
          results.find((r) => r.targetLanguage === activeTab && r.code) || results.find((r) => r.code);
        if (target?.code) {
          e.preventDefault();
          copyToClipboard(target.code)
            .then(() => notify(`Copied ${getLanguage(target.targetLanguage)?.name} output.`, 'success'))
            .catch(() => notify('Clipboard copy failed.', 'error'));
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, isRunning, notify, results, runConversion]);

  const stopConversion = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      setIsRunning(false);
      setConvertingTargets(new Set());
      notify('Conversion cancelled.', 'info');
    }
  };

  const handleOpenExplainer = () => {
    setExplainerDraft({
      code,
      language: sourceLanguage,
      exampleId,
      result: null,
    });
    navigate('/explain');
  };

  const lineCount = code ? code.split(/\r?\n/).length : 0;
  const charCount = code.length;
  const percent = progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;
  const activeResult = results.find((r) => r.targetLanguage === activeTab) || results[0];

  return (
    <div className="converter-stack">
      {/* Honest engine mode banner */}
      {!health.loading && !health.aiConfigured && (
        <div className="banner banner-warning" style={{ alignItems: 'center' }}>
          <AlertTriangle size={18} style={{ marginTop: 0 }} />
          <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ flex: '1 1 380px', minWidth: 0 }}>
              <strong>Local Demo Mode Active</strong> — No server-side AI API key is configured. Demo mode converts the{' '}
              <strong>8 curated Example Programs</strong> (verified across 13 languages); custom code honestly reports that an AI key is required.
            </div>
            <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
              <Link to="/examples" className="btn btn-secondary btn-sm">
                Example Library
              </Link>
              <Link to="/settings" className="btn btn-primary btn-sm">
                Configure AI Key
              </Link>
            </div>
          </div>
        </div>
      )}

      {globalError && (
        <div className="banner banner-error">
          <XCircle size={18} />
          <div style={{ flex: 1 }}>
            <strong>Conversion Error: </strong>
            <span style={{ color: 'var(--text-secondary)' }}>{globalError}</span>
          </div>
        </div>
      )}

      {/* Source Editor Card */}
      <section className="editor-shell" aria-label="Source code editor">
        <div className="editor-toolbar">
          <div className="editor-toolbar-group">
            <LanguageIcon langId={effectiveSourceLang} size={28} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <label htmlFor="source-lang-select" className="muted" style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                Source:
              </label>
              <select
                name="sourceLanguage"
                id="source-lang-select"
                className="select"
                style={{ width: 'auto', minWidth: 165, padding: '6px 10px', fontSize: '0.83rem' }}
                value={sourceLanguage}
                onChange={(e) => setSourceLanguage(e.target.value)}
              >
                <option value="auto">Auto-Detect Language</option>
                {LANGUAGES.map((lang) => (
                  <option key={lang.id} value={lang.id}>
                    {lang.name} ({lang.extension})
                  </option>
                ))}
              </select>

              {sourceLanguage === 'auto' && detection.languageId && (
                <span className="badge badge-accent" title="Detected automatically from source syntax">
                  <Sparkles size={11} />
                  Detected: {detection.languageName} ({detection.confidence}%)
                </span>
              )}
              {sourceLanguage !== 'auto' && (
                <button
                  type="button"
                  className="badge badge-info"
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSourceLanguage('auto')}
                  title="Switch back to Auto-Detect"
                >
                  Manual override · Reset to Auto
                </button>
              )}
            </div>
          </div>

          <div className="editor-toolbar-group">
            <div ref={sampleMenuRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSampleMenuOpen((o) => !o)}
              >
                <FileCode2 size={14} /> Sample
              </button>
              {sampleMenuOpen && (
                <div
                  className="glass-card"
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 'calc(100% + 6px)',
                    width: 260,
                    zIndex: 50,
                    padding: 6,
                    background: 'var(--bg-surface-solid)',
                    boxShadow: 'var(--shadow-lg)',
                  }}
                >
                  <div className="muted" style={{ fontSize: '0.68rem', fontWeight: 700, padding: '4px 8px', textTransform: 'uppercase' }}>
                    Verified Demo Examples
                  </div>
                  {EXAMPLE_PROGRAMS.map((ex) => (
                    <button
                      key={ex.id}
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ width: '100%', justifyContent: 'space-between', textAlign: 'left' }}
                      onClick={() => loadSample(ex)}
                    >
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{ex.title}</span>
                      <span className="muted" style={{ fontSize: '0.68rem' }}>{ex.category}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button type="button" className="btn btn-secondary btn-sm" onClick={handlePaste}>
              <ClipboardPaste size={14} /> Paste
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleOpenExplainer} disabled={!code.trim()}>
              <Sparkles size={14} /> Explain
            </button>
            <button type="button" className="btn btn-danger btn-sm" onClick={handleClear} disabled={!code && results.length === 0}>
              <Trash2 size={14} /> Clear
            </button>
          </div>
        </div>

        <CodeEditor
          value={code}
          onChange={setCode}
          language={effectiveSourceLang}
          height="320px"
        />

        <div className="editor-statusbar">
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <span>Lines: <strong style={{ color: 'var(--text-primary)' }}>{lineCount}</strong></span>
            <span>Characters: <strong style={{ color: 'var(--text-primary)' }}>{charCount.toLocaleString()}</strong></span>
            <span>Syntax: <strong style={{ color: 'var(--text-primary)' }}>{getLanguage(effectiveSourceLang)?.name}</strong></span>
            {exampleId && (
              <span className="badge badge-info" style={{ padding: '1px 7px', fontSize: '0.67rem' }}>
                Library Example Linked
              </span>
            )}
          </div>
          <div>
            Press <span className="kbd">Ctrl</span> + <span className="kbd">Enter</span> to convert
          </div>
        </div>
      </section>

      {/* Target Languages Multi-Select Bar */}
      <section className="glass-card target-bar" aria-label="Target language selection">
        <div className="target-header-row">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '1.02rem' }}>Target Languages</h2>
              <span className="badge badge-accent">{targetLanguages.length} selected</span>
            </div>
            <p className="muted" style={{ fontSize: '0.78rem', marginTop: 3 }}>
              Choose one or multiple languages. Default selections are C and C++.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div className="input-icon-wrap" style={{ width: 210 }}>
              <Search size={14} className="input-icon" />
              <input
                id="target-lang-search"
                name="targetLanguageSearch"
                type="text"
                className="input"
                style={{ paddingTop: 6, paddingBottom: 6, fontSize: '0.8rem' }}
                placeholder="Search target language..."
                aria-label="Search target languages"
                value={targetSearch}
                onChange={(e) => setTargetSearch(e.target.value)}
              />
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={selectAllTargets}>
              <CheckCheck size={14} /> Select All
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearTargets}>
              Clear Selection
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => applyPreset(DEFAULT_TARGET_LANGUAGES)}
              title="Reset targets to default C and C++"
            >
              Default
            </button>
          </div>
        </div>

        {/* Quick Preset Chips */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span className="muted" style={{ fontSize: '0.72rem', fontWeight: 600 }}>Presets:</span>
          {TARGET_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="badge"
              style={{ cursor: 'pointer' }}
              onClick={() => applyPreset(preset.targets)}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Checkboxes Grid */}
        {filteredTargets.length === 0 ? (
          <div className="muted" style={{ padding: '14px 0', fontSize: '0.84rem' }}>
            No languages match &ldquo;{targetSearch}&rdquo;.
          </div>
        ) : (
          <div className="target-chip-grid">
            {filteredTargets.map((lang) => {
              const checked = targetLanguages.includes(lang.id);
              return (
                <label
                  key={lang.id}
                  className={`target-checkbox-card ${checked ? 'selected' : ''}`}
                >
                  <input
                    id={`target-lang-${lang.id}`}
                    name={`target_${lang.id}`}
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleTarget(lang.id)}
                  />
                  <LanguageIcon langId={lang.id} size={22} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {lang.name}
                  </span>
                </label>
              );
            })}
          </div>
        )}

        {/* Convert CTA + Progress */}
        <div className="convert-cta-row">
          <div style={{ flex: 1, minWidth: 220, display: 'flex', flexDirection: 'column', gap: 6 }}>
            {isRunning ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                    <Loader2 size={13} className="spin" style={{ color: 'var(--accent-blue)' }} />
                    Converting {progress.done} of {progress.total} target{progress.total > 1 ? 's' : ''}...
                  </span>
                  <span className="mono muted">{percent}%</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${Math.max(8, percent)}%` }} />
                </div>
              </>
            ) : lastRunMeta ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: '0.79rem' }}>
                <span className={`badge ${lastRunMeta.failCount === 0 ? 'badge-success' : 'badge-warning'}`}>
                  {lastRunMeta.okCount} ready{lastRunMeta.failCount > 0 ? ` · ${lastRunMeta.failCount} failed` : ''}
                </span>
                <span className="muted">
                  Engine: {lastRunMeta.mode === 'demo' ? 'Local Demo Mode' : lastRunMeta.provider || 'AI Provider'}
                  {lastRunMeta.resolvedSource ? ` · Source: ${getLanguage(lastRunMeta.resolvedSource)?.name}` : ''}
                </span>
              </div>
            ) : (
              <div className="muted" style={{ fontSize: '0.8rem' }}>
                Each target language renders in its own syntax-highlighted panel with copy, download, expand, and regenerate actions.
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {isRunning && (
              <button type="button" className="btn btn-danger" onClick={stopConversion}>
                <Square size={14} /> Stop
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => runConversion()}
              disabled={isRunning || targetLanguages.length === 0 || !code.trim()}
            >
              {isRunning ? <Loader2 size={18} className="spin" /> : <Wand2 size={18} />}
              <span>{isRunning ? 'Converting...' : `Convert Code (${targetLanguages.length})`}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Conversion Output Section */}
      <section aria-label="Converted code outputs">
        <div className="section-heading">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h2>Conversion Results</h2>
            {results.length > 0 && (
              <span className="badge badge-info">{results.length} panel{results.length > 1 ? 's' : ''}</span>
            )}
          </div>

          {results.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => navigate('/compare')}
              >
                <Columns2 size={14} /> Compare Side-by-Side
              </button>

              <div className="segmented" role="group" aria-label="Output view mode">
                <button
                  type="button"
                  className={viewMode === 'grid' ? 'active' : ''}
                  onClick={() => setViewMode('grid')}
                >
                  <LayoutGrid size={13} /> Grid
                </button>
                <button
                  type="button"
                  className={viewMode === 'tabs' ? 'active' : ''}
                  onClick={() => setViewMode('tabs')}
                >
                  <Columns2 size={13} /> Tabs
                </button>
              </div>
            </div>
          )}
        </div>

        {results.length === 0 ? (
          <div className="glass-card empty-state">
            <div className="empty-icon">
              <Wand2 size={24} />
            </div>
            <h3>Ready to Convert Across 13 Languages</h3>
            <p className="muted" style={{ maxWidth: 480, fontSize: '0.88rem', lineHeight: 1.55 }}>
              Paste or write source code above, confirm your target languages (defaults: C and C++), and click{' '}
              <strong>Convert Code</strong>. Every target appears in its own independent Monaco panel.
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
              <button type="button" className="btn btn-primary" onClick={() => runConversion()}>
                Convert Current Sample <ArrowRight size={15} />
              </button>
              <Link to="/examples" className="btn btn-secondary">
                Browse 8 Example Programs
              </Link>
            </div>
          </div>
        ) : viewMode === 'tabs' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="tab-strip" role="tablist">
              {results.map((r) => {
                const lang = getLanguage(r.targetLanguage);
                const isActive = r.targetLanguage === activeResult?.targetLanguage;
                return (
                  <button
                    key={r.targetLanguage}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`tab-btn ${isActive ? 'active' : ''}`}
                    onClick={() => setActiveTab(r.targetLanguage)}
                  >
                    <LanguageIcon langId={r.targetLanguage} size={20} />
                    <span>{lang?.name || r.targetLanguage}</span>
                    {convertingTargets.has(r.targetLanguage) && <Loader2 size={12} className="spin" />}
                  </button>
                );
              })}
            </div>
            {activeResult && (
              <OutputPanel
                result={activeResult}
                isConverting={convertingTargets.has(activeResult.targetLanguage)}
                onRegenerate={(langId) => runConversion([langId])}
                height="420px"
                baseFileName={exampleId || 'converted'}
              />
            )}
          </div>
        ) : (
          <div className={`outputs-grid ${results.length === 1 ? 'single' : ''}`}>
            {results.map((r) => (
              <OutputPanel
                key={r.targetLanguage}
                result={r}
                isConverting={convertingTargets.has(r.targetLanguage)}
                onRegenerate={(langId) => runConversion([langId])}
                height="360px"
                baseFileName={exampleId || 'converted'}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
