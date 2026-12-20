import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftRight, Check, Copy, Download, Plus, X } from 'lucide-react';
import { getLanguage, LANGUAGES } from '../../shared/languages.js';
import { EXAMPLE_PROGRAMS } from '../../shared/examples.js';
import { copyToClipboard, downloadCodeFile } from '../utils/download.js';
import { useApp } from '../context/AppContext.jsx';
import { CodeEditor } from '../components/CodeEditor.jsx';
import { LanguageIcon } from '../components/LanguageIcon.jsx';

export function ComparePage() {
  const { converterDraft, setConverterDraft, notify } = useApp();
  const navigate = useNavigate();

  const hasLiveResults = converterDraft.results.some((r) => r.code && r.code.trim());
  const [sourceMode, setSourceMode] = useState(hasLiveResults ? 'live' : 'example');
  const [selectedExampleId, setSelectedExampleId] = useState(EXAMPLE_PROGRAMS[1].id);
  const [selectedLangs, setSelectedLangs] = useState(() => {
    if (hasLiveResults) {
      const ids = converterDraft.results.filter((r) => r.code).map((r) => r.targetLanguage).slice(0, 3);
      return ids.length >= 2 ? ids : ['python', 'c', 'cpp'];
    }
    return ['python', 'c', 'cpp'];
  });
  const [copiedLang, setCopiedLang] = useState(null);

  const activeExample = useMemo(
    () => EXAMPLE_PROGRAMS.find((ex) => ex.id === selectedExampleId) || EXAMPLE_PROGRAMS[0],
    [selectedExampleId]
  );

  const liveCodeMap = useMemo(() => {
    const map = {};
    if (converterDraft.code?.trim()) {
      const srcId = converterDraft.sourceLanguage === 'auto' ? 'python' : converterDraft.sourceLanguage;
      map[srcId] = converterDraft.code;
    }
    for (const r of converterDraft.results) {
      if (r.code && r.code.trim()) {
        map[r.targetLanguage] = r.code;
      }
    }
    return map;
  }, [converterDraft]);

  const availableLiveLangs = Object.keys(liveCodeMap);

  const updateSlotLang = (idx, langId) => {
    setSelectedLangs((prev) => prev.map((val, i) => (i === idx ? langId : val)));
  };

  const addColumn = () => {
    if (selectedLangs.length >= 3) return;
    const pool = sourceMode === 'live' ? availableLiveLangs : LANGUAGES.map((l) => l.id);
    const next = pool.find((id) => !selectedLangs.includes(id)) || 'rust';
    setSelectedLangs((prev) => [...prev, next]);
  };

  const removeColumn = (idx) => {
    if (selectedLangs.length <= 2) return;
    setSelectedLangs((prev) => prev.filter((_, i) => i !== idx));
  };

  const getCodeForLang = (langId) => {
    if (sourceMode === 'live') {
      return liveCodeMap[langId] || '';
    }
    return activeExample.code[langId] || '';
  };

  const handleCopy = async (langId, text) => {
    try {
      await copyToClipboard(text);
      setCopiedLang(langId);
      notify(`Copied ${getLanguage(langId)?.name} snippet.`, 'success');
      setTimeout(() => setCopiedLang(null), 1600);
    } catch {
      notify('Clipboard copy failed.', 'error');
    }
  };

  const openInConverter = () => {
    const primary = selectedLangs[0] || 'python';
    const snippet = getCodeForLang(primary);
    const others = selectedLangs.slice(1);
    setConverterDraft({
      code: snippet,
      sourceLanguage: primary,
      targetLanguages: others.length > 0 ? others : ['c', 'cpp'],
      exampleId: sourceMode === 'example' ? activeExample.id : null,
      results: [],
      lastRunMeta: null,
    });
    navigate('/convert');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h1>Compare Languages</h1>
          <p>
            Inspect syntax, verbosity, typing systems, and memory models side-by-side across 2 or 3 languages simultaneously.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={openInConverter}>
          <ArrowLeftRight size={14} /> Open in Converter
        </button>
      </div>

      {/* Controls */}
      <div
        className="glass-card"
        style={{
          padding: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div className="segmented" role="group" aria-label="Comparison source">
            <button
              type="button"
              className={sourceMode === 'example' ? 'active' : ''}
              onClick={() => setSourceMode('example')}
            >
              Example Library
            </button>
            <button
              type="button"
              className={sourceMode === 'live' ? 'active' : ''}
              onClick={() => {
                setSourceMode('live');
                if (availableLiveLangs.length >= 2) {
                  setSelectedLangs(availableLiveLangs.slice(0, Math.min(3, availableLiveLangs.length)));
                }
              }}
              disabled={!hasLiveResults}
              title={!hasLiveResults ? 'Run a conversion first to compare live outputs' : 'Compare your latest conversion results'}
            >
              Latest Conversion ({availableLiveLangs.length})
            </button>
          </div>

          {sourceMode === 'example' && (
            <select
              id="compare-example-select"
              name="compareExample"
              className="select"
              style={{ width: 'auto', minWidth: 220, padding: '7px 11px', fontSize: '0.84rem' }}
              value={selectedExampleId}
              onChange={(e) => setSelectedExampleId(e.target.value)}
              aria-label="Choose example program to compare"
            >
              {EXAMPLE_PROGRAMS.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.title} ({ex.category})
                </option>
              ))}
            </select>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {selectedLangs.length < 3 && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={addColumn}>
              <Plus size={14} /> Add Language Panel
            </button>
          )}
        </div>
      </div>

      {/* Side-by-side Editors */}
      <div className={`compare-grid cols-${selectedLangs.length}`}>
        {selectedLangs.map((langId, idx) => {
          const lang = getLanguage(langId);
          const snippet = getCodeForLang(langId);
          const lines = snippet ? snippet.split(/\r?\n/).length : 0;
          const chars = snippet.length;
          const options = sourceMode === 'live' ? availableLiveLangs : LANGUAGES.map((l) => l.id);

          return (
            <div key={`${idx}-${langId}`} className="output-panel">
              <div className="output-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <LanguageIcon langId={langId} size={24} />
                  <select
                    id={`compare-col-${idx}`}
                    name={`compareCol${idx}`}
                    className="select"
                    style={{ width: 'auto', padding: '4px 8px', fontSize: '0.82rem', fontWeight: 600 }}
                    value={langId}
                    onChange={(e) => updateSlotLang(idx, e.target.value)}
                    aria-label={`Select language for column ${idx + 1}`}
                  >
                    {options.map((id) => (
                      <option key={id} value={id}>
                        {getLanguage(id)?.name || id}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="output-actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon btn-sm"
                    onClick={() => handleCopy(langId, snippet)}
                    disabled={!snippet}
                    title="Copy code"
                  >
                    {copiedLang === langId ? <Check size={14} style={{ color: 'var(--success)' }} /> : <Copy size={14} />}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon btn-sm"
                    onClick={() => {
                      const f = downloadCodeFile(snippet, langId, sourceMode === 'example' ? activeExample.id : 'compared');
                      notify(`Downloaded ${f}`, 'success');
                    }}
                    disabled={!snippet}
                    title="Download file"
                  >
                    <Download size={14} />
                  </button>
                  {selectedLangs.length > 2 && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon btn-sm"
                      onClick={() => removeColumn(idx)}
                      title="Remove panel"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>

              <CodeEditor value={snippet} language={langId} readOnly height="380px" />

              <div className="editor-statusbar">
                <span>{lines} lines · {chars} chars</span>
                <span className="muted">{lang?.typing}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Metadata Comparison Table */}
      <div className="glass-card data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Property</th>
              {selectedLangs.map((id, i) => (
                <th key={`${i}-${id}`}>{getLanguage(id)?.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="muted">File Extension</td>
              {selectedLangs.map((id, i) => (
                <td key={`${i}-${id}`} className="mono">{getLanguage(id)?.extension}</td>
              ))}
            </tr>
            <tr>
              <td className="muted">Paradigm</td>
              {selectedLangs.map((id, i) => (
                <td key={`${i}-${id}`}>{getLanguage(id)?.paradigm}</td>
              ))}
            </tr>
            <tr>
              <td className="muted">Typing System</td>
              {selectedLangs.map((id, i) => (
                <td key={`${i}-${id}`}>{getLanguage(id)?.typing}</td>
              ))}
            </tr>
            <tr>
              <td className="muted">Memory Management</td>
              {selectedLangs.map((id, i) => (
                <td key={`${i}-${id}`}>{getLanguage(id)?.memory}</td>
              ))}
            </tr>
            <tr>
              <td className="muted">Entry Point</td>
              {selectedLangs.map((id, i) => (
                <td key={`${i}-${id}`} className="mono" style={{ fontSize: '0.77rem' }}>
                  {getLanguage(id)?.entryPoint}
                </td>
              ))}
            </tr>
            <tr>
              <td className="muted">Lines of Code (this snippet)</td>
              {selectedLangs.map((id, i) => {
                const txt = getCodeForLang(id);
                return (
                  <td key={`${i}-${id}`} className="mono" style={{ fontWeight: 700 }}>
                    {txt ? txt.split(/\r?\n/).length : 0} lines
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
