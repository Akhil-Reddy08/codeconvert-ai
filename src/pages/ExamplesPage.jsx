import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftRight, Check, Copy, Search, Sparkles, Terminal } from 'lucide-react';
import { getLanguage, LANGUAGES } from '../../shared/languages.js';
import { EXAMPLE_CATEGORIES, EXAMPLE_PROGRAMS } from '../../shared/examples.js';
import { copyToClipboard } from '../utils/download.js';
import { useApp } from '../context/AppContext.jsx';
import { LanguageIcon } from '../components/LanguageIcon.jsx';

export function ExamplesPage() {
  const { setConverterDraft, setExplainerDraft, notify } = useApp();
  const navigate = useNavigate();

  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [previewLang, setPreviewLang] = useState('python');
  const [copiedId, setCopiedId] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return EXAMPLE_PROGRAMS.filter((ex) => {
      const catOk = category === 'All' || ex.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        ex.title.toLowerCase().includes(q) ||
        ex.description.toLowerCase().includes(q) ||
        ex.keyConcepts.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [category, search]);

  const loadInConverter = (ex) => {
    setConverterDraft({
      code: ex.code[previewLang] || ex.code.python,
      sourceLanguage: previewLang,
      targetLanguages: previewLang === 'c' ? ['cpp', 'rust'] : previewLang === 'cpp' ? ['c', 'java'] : ['c', 'cpp'],
      exampleId: ex.id,
      results: [],
      lastRunMeta: null,
    });
    notify(`Loaded "${ex.title}" (${getLanguage(previewLang)?.name}) in Converter.`, 'info');
    navigate('/convert');
  };

  const openInExplainer = (ex) => {
    setExplainerDraft({
      code: ex.code[previewLang] || ex.code.python,
      language: previewLang,
      exampleId: ex.id,
      result: null,
    });
    navigate('/explain');
  };

  const handleCopy = async (ex) => {
    try {
      await copyToClipboard(ex.code[previewLang] || ex.code.python);
      setCopiedId(ex.id);
      notify(`Copied "${ex.title}" in ${getLanguage(previewLang)?.name}.`, 'success');
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      notify('Clipboard copy failed.', 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h1>Example Programs Library</h1>
          <p>
            {EXAMPLE_PROGRAMS.length} curated, verified programs implemented identically across all {LANGUAGES.length} supported languages
            ({EXAMPLE_PROGRAMS.length * LANGUAGES.length} runnable snippets). All work immediately in Local Demo Mode!
          </p>
        </div>
      </div>

      {/* Filters */}
      <div
        className="glass-card"
        style={{
          padding: 14,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {EXAMPLE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`tab-btn ${category === cat ? 'active' : ''}`}
              style={{ padding: '6px 12px', fontSize: '0.79rem' }}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div className="input-icon-wrap" style={{ width: 220 }}>
            <Search size={14} className="input-icon" />
            <input
              id="examples-search"
              name="examplesSearch"
              type="text"
              className="input"
              style={{ paddingTop: 6, paddingBottom: 6, fontSize: '0.82rem' }}
              placeholder="Search programs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <LanguageIcon langId={previewLang} size={24} />
            <select
              id="examples-preview-lang"
              name="examplesPreviewLanguage"
              className="select"
              style={{ width: 'auto', padding: '6px 10px', fontSize: '0.82rem' }}
              value={previewLang}
              onChange={(e) => setPreviewLang(e.target.value)}
              aria-label="Preview language"
            >
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Example Cards */}
      {filtered.length === 0 ? (
        <div className="glass-card empty-state">
          <h3>No matching programs</h3>
          <p className="muted" style={{ fontSize: '0.85rem' }}>Try clearing the search filter or choosing &ldquo;All&rdquo;.</p>
        </div>
      ) : (
        <div className="examples-grid">
          {filtered.map((ex) => {
            const snippet = ex.code[previewLang] || ex.code.python;
            return (
              <article key={ex.id} className="glass-card interactive" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <div style={{ padding: '16px 16px 12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <span className="badge badge-info">{ex.category}</span>
                      <span className="badge">{ex.difficulty}</span>
                    </div>
                    <span className="mono muted" style={{ fontSize: '0.7rem' }}>{ex.complexity.time}</span>
                  </div>
                  <h3 style={{ fontSize: '1.04rem' }}>{ex.title}</h3>
                  <p className="secondary" style={{ fontSize: '0.81rem', lineHeight: 1.48 }}>{ex.description}</p>
                </div>

                <pre
                  style={{
                    margin: 0,
                    padding: '11px 14px',
                    fontSize: '0.72rem',
                    lineHeight: 1.48,
                    background: 'var(--bg-input)',
                    borderTop: '1px solid var(--border-subtle)',
                    borderBottom: '1px solid var(--border-subtle)',
                    maxHeight: 170,
                    overflow: 'auto',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {snippet}
                </pre>

                <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.73rem' }}>
                  <div className="muted" style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 3 }}>
                    <Terminal size={12} /> Expected Output
                  </div>
                  <div className="mono" style={{ color: 'var(--success)', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                    {ex.expectedOutput}
                  </div>
                </div>

                <div style={{ padding: '12px 14px', marginTop: 'auto', display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => loadInConverter(ex)}>
                    <ArrowLeftRight size={13} /> Convert
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => openInExplainer(ex)}>
                    <Sparkles size={13} /> Explain
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon btn-sm"
                    onClick={() => handleCopy(ex)}
                    title={`Copy ${getLanguage(previewLang)?.name} snippet`}
                  >
                    {copiedId === ex.id ? <Check size={14} style={{ color: 'var(--success)' }} /> : <Copy size={14} />}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
