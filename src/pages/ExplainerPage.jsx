import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Cpu,
  FileCode2,
  Loader2,
  Sparkles,
  Terminal,
  Trash2,
  XCircle,
} from 'lucide-react';
import { getLanguage, LANGUAGES } from '../../shared/languages.js';
import { detectLanguage } from '../../shared/detectLanguage.js';
import { EXAMPLE_PROGRAMS } from '../../shared/examples.js';
import { explainCodeRequest } from '../services/api.js';
import { useApp } from '../context/AppContext.jsx';
import { CodeEditor } from '../components/CodeEditor.jsx';
import { LanguageIcon } from '../components/LanguageIcon.jsx';

export function ExplainerPage() {
  const { explainerDraft, setExplainerDraft, health, notify } = useApp();
  const [loading, setLoading] = useState(false);
  const [errorInfo, setErrorInfo] = useState(null);
  const [activeLine, setActiveLine] = useState(null);

  const { code, language, exampleId, result } = explainerDraft;
  const detection = useMemo(() => detectLanguage(code), [code]);
  const effectiveLang = language === 'auto' ? detection.languageId || 'python' : language;

  const runExplain = useCallback(async () => {
    setErrorInfo(null);
    setActiveLine(null);

    if (!code.trim()) {
      notify('Paste or load code to explain.', 'warning', 'Empty Input');
      return;
    }

    setLoading(true);
    try {
      const data = await explainCodeRequest({ code, language, exampleId });
      if (!data.ok) {
        setErrorInfo({
          message: data.error || 'Unable to generate explanation.',
          errorCode: data.errorCode || null,
          staticSummary: data.staticSummary || null,
        });
        setExplainerDraft((prev) => ({ ...prev, result: null }));
        notify(data.error || 'Explanation unavailable.', data.errorCode === 'AI_NOT_CONFIGURED' ? 'warning' : 'error');
        return;
      }

      setExplainerDraft((prev) => ({
        ...prev,
        result: {
          mode: data.mode,
          provider: data.provider || null,
          model: data.model || null,
          detectedLanguage: data.detectedLanguage,
          ...data.explanation,
        },
      }));
      notify(
        data.mode === 'demo' ? 'Loaded curated example explanation (Demo Mode).' : 'AI code explanation complete.',
        data.mode === 'demo' ? 'warning' : 'success'
      );
    } catch (err) {
      setErrorInfo({ message: err?.message || 'Network error while requesting explanation.' });
      notify('Failed to reach /api/explain.', 'error');
    } finally {
      setLoading(false);
    }
  }, [code, exampleId, language, notify, setExplainerDraft]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !loading) {
        e.preventDefault();
        runExplain();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [loading, runExplain]);

  const loadExample = (exId) => {
    const ex = EXAMPLE_PROGRAMS.find((item) => item.id === exId);
    if (!ex) return;
    const langId = language === 'auto' ? 'python' : language;
    setExplainerDraft({
      code: ex.code[langId] || ex.code.python,
      language: langId,
      exampleId: ex.id,
      result: null,
    });
    setErrorInfo(null);
    setActiveLine(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h1>Code Explainer</h1>
          <p>
            Understand unfamiliar code with structured overview, time/space complexity, expected output prediction,
            and interactive line-by-line highlights.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={runExplain}
          disabled={loading || !code.trim()}
        >
          {loading ? <Loader2 size={16} className="spin" /> : <Sparkles size={16} />}
          {loading ? 'Analyzing...' : 'Explain Code'}
        </button>
      </div>

      {!health.loading && !health.aiConfigured && (
        <div className="banner banner-warning">
          <AlertTriangle size={17} />
          <div>
            <strong>Local Demo Mode:</strong> Curated line-by-line explanations work for all 8 built-in Example Programs.
            Configure an AI API key on the server to analyze arbitrary custom code.
          </div>
        </div>
      )}

      <div className="split-grid">
        {/* Left: Interactive Monaco Editor */}
        <section className="editor-shell">
          <div className="editor-toolbar">
            <div className="editor-toolbar-group">
              <LanguageIcon langId={effectiveLang} size={26} />
              <select
                id="explainer-source-lang"
                name="explainerSourceLanguage"
                className="select"
                style={{ width: 'auto', minWidth: 155, padding: '5px 10px', fontSize: '0.82rem' }}
                value={language}
                onChange={(e) => setExplainerDraft((prev) => ({ ...prev, language: e.target.value }))}
                aria-label="Source language"
              >
                <option value="auto">Auto-Detect</option>
                {LANGUAGES.map((l) => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>
              {language === 'auto' && detection.languageId && (
                <span className="badge badge-accent">{detection.languageName} ({detection.confidence}%)</span>
              )}
            </div>

            <div className="editor-toolbar-group">
              <select
                id="explainer-example-select"
                name="explainerExample"
                className="select"
                style={{ width: 'auto', maxWidth: 185, padding: '5px 10px', fontSize: '0.8rem' }}
                value=""
                onChange={(e) => loadExample(e.target.value)}
                aria-label="Load example into explainer"
              >
                <option value="">Load example...</option>
                {EXAMPLE_PROGRAMS.map((ex) => (
                  <option key={ex.id} value={ex.id}>{ex.title}</option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => {
                  setExplainerDraft((prev) => ({ ...prev, code: '', exampleId: null, result: null }));
                  setErrorInfo(null);
                  setActiveLine(null);
                }}
              >
                <Trash2 size={14} /> Clear
              </button>
            </div>
          </div>

          <CodeEditor
            value={code}
            onChange={(val) => setExplainerDraft((prev) => ({ ...prev, code: val }))}
            language={effectiveLang}
            height="480px"
            highlightedLine={activeLine}
          />

          <div className="editor-statusbar">
            <span>
              {activeLine ? `Highlighting line ${activeLine}` : 'Click any line card on the right to highlight it here'}
            </span>
            <span><span className="kbd">Ctrl</span> + <span className="kbd">Enter</span> to explain</span>
          </div>
        </section>

        {/* Right: Structured Explanation Output */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {errorInfo && (
            <div className="glass-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="banner banner-error">
                <XCircle size={18} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <strong>Explanation Unavailable</strong>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>{errorInfo.message}</span>
                </div>
              </div>
              {errorInfo.staticSummary && (
                <div className="muted" style={{ fontSize: '0.78rem' }}>
                  Basic file metrics: {errorInfo.staticSummary.totalLines} lines · {errorInfo.staticSummary.nonEmptyLines} non-empty · {errorInfo.staticSummary.characters} chars
                </div>
              )}
              {errorInfo.errorCode === 'AI_NOT_CONFIGURED' && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => loadExample('fibonacci')}>
                    Load Curated Example
                  </button>
                  <Link to="/settings" className="btn btn-secondary btn-sm">
                    Setup AI API Key
                  </Link>
                </div>
              )}
            </div>
          )}

          {!result && !errorInfo && !loading && (
            <div className="glass-card empty-state" style={{ minHeight: 480 }}>
              <div className="empty-icon">
                <FileCode2 size={24} />
              </div>
              <h3>Ready to Analyze Code</h3>
              <p className="muted" style={{ fontSize: '0.86rem', maxWidth: 360 }}>
                Click <strong>Explain Code</strong> to generate a full summary, complexity estimate, expected output trace, and clickable line-by-line breakdown.
              </p>
              <button type="button" className="btn btn-primary btn-sm" onClick={runExplain} disabled={!code.trim()}>
                <Sparkles size={14} /> Analyze Current Code
              </button>
            </div>
          )}

          {loading && (
            <div className="glass-card empty-state" style={{ minHeight: 480 }}>
              <Loader2 size={28} className="spin" style={{ color: 'var(--accent-purple)' }} />
              <h3>Analyzing {getLanguage(effectiveLang)?.name || 'Source'} Code...</h3>
              <p className="muted" style={{ fontSize: '0.84rem' }}>
                Tracing logic statically (code is never executed on the server).
              </p>
            </div>
          )}

          {result && !loading && (
            <div className="glass-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <h2 style={{ fontSize: '1.1rem' }}>Analysis Summary</h2>
                <span className={`badge ${result.mode === 'ai' ? 'badge-accent' : 'badge-warning'}`}>
                  {result.mode === 'ai' ? result.provider || 'AI Analysis' : 'Local Demo Mode'}
                </span>
              </div>

              <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-primary)' }}>{result.overview}</p>

              {result.warnings?.length > 0 && (
                <div className="banner banner-warning" style={{ padding: '9px 12px' }}>
                  <AlertTriangle size={15} />
                  <div style={{ fontSize: '0.78rem', display: 'flex', flexDirection: 'column', gap: 3 }}>
                    {result.warnings.map((w, i) => <span key={i}>{w}</span>)}
                  </div>
                </div>
              )}

              {/* Complexity cards */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div style={{ padding: 12, borderRadius: 10, background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                  <div className="muted" style={{ fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                    <Cpu size={12} /> Time Complexity
                  </div>
                  <div className="mono" style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--accent-blue)' }}>
                    {result.complexity?.time || 'N/A'}
                  </div>
                </div>
                <div style={{ padding: 12, borderRadius: 10, background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                  <div className="muted" style={{ fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                    <Cpu size={12} /> Space Complexity
                  </div>
                  <div className="mono" style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--accent-purple)' }}>
                    {result.complexity?.space || 'N/A'}
                  </div>
                </div>
              </div>

              {result.keyConcepts?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {result.keyConcepts.map((concept) => (
                    <span key={concept} className="badge badge-info">{concept}</span>
                  ))}
                </div>
              )}

              {result.expectedOutput && (
                <div style={{ borderRadius: 10, border: '1px solid var(--border-subtle)', background: 'var(--bg-input)', overflow: 'hidden' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '6px 11px',
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      color: 'var(--text-muted)',
                      borderBottom: '1px solid var(--border-subtle)',
                    }}
                  >
                    <Terminal size={12} /> Expected Output (static trace)
                  </div>
                  <pre style={{ margin: 0, padding: '10px 12px', fontSize: '0.78rem', color: 'var(--success)', overflowX: 'auto' }}>
                    {result.expectedOutput}
                  </pre>
                </div>
              )}

              {result.edgeCases?.length > 0 && (
                <div>
                  <h3 style={{ fontSize: '0.88rem', marginBottom: 6 }}>Edge Cases &amp; Notes</h3>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.82rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 4, lineHeight: 1.5 }}>
                    {result.edgeCases.map((ec, i) => <li key={i}>{ec}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Line-by-Line Interactive Cards */}
      {result?.lineByLine?.length > 0 && (
        <section className="glass-card" style={{ padding: 20 }}>
          <div className="section-heading" style={{ marginBottom: 12 }}>
            <h2>Line-by-Line Explanation</h2>
            <span className="muted" style={{ fontSize: '0.78rem' }}>
              Click any card to highlight that line in the Monaco editor above
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 10 }}>
            {result.lineByLine.map((item) => {
              const isSelected = activeLine === item.line;
              return (
                <button
                  key={`${item.line}-${item.code}`}
                  type="button"
                  className={`line-card ${isSelected ? 'active' : ''}`}
                  style={{ textAlign: 'left', width: '100%' }}
                  onClick={() => setActiveLine(isSelected ? null : item.line)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <span className="badge badge-accent" style={{ padding: '1px 7px', fontSize: '0.68rem' }}>
                      Line {item.line}
                    </span>
                  </div>
                  <div className="line-card-code">{item.code}</div>
                  <div className="line-card-desc">{item.explanation}</div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
