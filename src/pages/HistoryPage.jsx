import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeftRight,
  Download,
  Eye,
  History,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { getLanguage, LANGUAGES } from '../../shared/languages.js';
import { downloadCodeFile, downloadJsonFile, formatRelativeTime } from '../utils/download.js';
import { useApp } from '../context/AppContext.jsx';
import { CodeEditor } from '../components/CodeEditor.jsx';
import { LanguageIcon } from '../components/LanguageIcon.jsx';

export function HistoryPage() {
  const { history, deleteHistoryEntry, clearHistory, setConverterDraft, notify } = useApp();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [langFilter, setLangFilter] = useState('all');
  const [modeFilter, setModeFilter] = useState('all');
  const [inspectItem, setInspectItem] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return history.filter((item) => {
      if (modeFilter !== 'all' && item.mode !== modeFilter) return false;
      if (langFilter !== 'all') {
        const hitSource = item.sourceLanguage === langFilter;
        const hitTarget = (item.targetLanguages || []).includes(langFilter);
        if (!hitSource && !hitTarget) return false;
      }
      if (!q) return true;
      const srcName = (getLanguage(item.sourceLanguage)?.name || item.sourceLanguage || '').toLowerCase();
      const targetsText = (item.targetLanguages || [])
        .map((id) => getLanguage(id)?.name || id)
        .join(' ')
        .toLowerCase();
      return (
        srcName.includes(q) ||
        targetsText.includes(q) ||
        (item.sourceCode || '').toLowerCase().includes(q) ||
        (item.outputs || []).some((o) => (o.summary || '').toLowerCase().includes(q))
      );
    });
  }, [history, langFilter, modeFilter, search]);

  const reopenInConverter = (entry) => {
    setConverterDraft({
      code: entry.sourceCode || '',
      sourceLanguage: entry.sourceLanguage || 'auto',
      targetLanguages: entry.targetLanguages || ['c', 'cpp'],
      exampleId: entry.exampleId || null,
      results: (entry.outputs || []).map((o) => ({
        ...o,
        targetName: getLanguage(o.targetLanguage)?.name || o.targetLanguage,
        fileName: getLanguage(o.targetLanguage)?.fileName,
        mode: entry.mode,
      })),
      lastRunMeta: {
        timestamp: entry.timestamp,
        mode: entry.mode,
        resolvedSource: entry.sourceLanguage,
        okCount: entry.succeeded ?? 0,
        failCount: entry.failed ?? 0,
      },
    });
    navigate('/convert');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h1>Conversion History</h1>
          <p>
            Stored privately in your browser&rsquo;s local storage (up to 60 recent runs). Search, inspect outputs, export JSON, or reopen directly in the Converter.
          </p>
        </div>
        {history.length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                downloadJsonFile(history, 'codeconvert-ai-history.json');
                notify('Exported conversion history JSON.', 'success');
              }}
            >
              <Download size={14} /> Export JSON
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => setConfirmClear(true)}
            >
              <Trash2 size={14} /> Clear All
            </button>
          </div>
        )}
      </div>

      {/* Filters */}
      <div
        className="glass-card"
        style={{
          padding: 14,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          flexWrap: 'wrap',
        }}
      >
        <div className="input-icon-wrap" style={{ flex: '1 1 240px' }}>
          <Search size={14} className="input-icon" />
          <input
            id="history-search"
            name="historySearch"
            type="text"
            className="input"
            placeholder="Search history by code, language, or summary..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search conversion history"
          />
        </div>
        <select
          id="history-lang-filter"
          name="historyLanguageFilter"
          className="select"
          style={{ width: 'auto', minWidth: 160 }}
          value={langFilter}
          onChange={(e) => setLangFilter(e.target.value)}
          aria-label="Filter by language"
        >
          <option value="all">All Languages</option>
          {LANGUAGES.map((l) => (
            <option key={l.id} value={l.id}>{l.name}</option>
          ))}
        </select>
        <select
          id="history-mode-filter"
          name="historyModeFilter"
          className="select"
          style={{ width: 'auto', minWidth: 140 }}
          value={modeFilter}
          onChange={(e) => setModeFilter(e.target.value)}
          aria-label="Filter by mode"
        >
          <option value="all">All Modes</option>
          <option value="ai">Live AI</option>
          <option value="demo">Demo Mode</option>
        </select>
      </div>

      {/* Results */}
      {history.length === 0 ? (
        <div className="glass-card empty-state">
          <div className="empty-icon"><History size={24} /></div>
          <h3>No conversion history yet</h3>
          <p className="muted" style={{ maxWidth: 420, fontSize: '0.87rem' }}>
            Every conversion run you execute in the workspace will automatically appear here for quick searching and recall.
          </p>
          <Link to="/convert" className="btn btn-primary btn-sm">
            <ArrowLeftRight size={14} /> Go to Code Converter
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card empty-state">
          <h3>No matching history records</h3>
          <p className="muted" style={{ fontSize: '0.85rem' }}>Adjust your search terms or language filters.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map((item) => {
            const firstLine = (item.sourceCode || '').trim().split(/\r?\n/)[0] || '';
            return (
              <article
                key={item.id}
                className="glass-card"
                style={{
                  padding: 16,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 16,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ flex: '1 1 320px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <LanguageIcon langId={item.sourceLanguage} size={24} />
                    <strong>{getLanguage(item.sourceLanguage)?.name || item.sourceLanguage}</strong>
                    <span className="muted">→</span>
                    {(item.targetLanguages || []).map((tid) => (
                      <span key={tid} className="badge">{getLanguage(tid)?.name || tid}</span>
                    ))}
                    <span className={`badge ${item.mode === 'ai' ? 'badge-accent' : 'badge-warning'}`}>
                      {item.mode === 'ai' ? 'AI' : 'Demo'}
                    </span>
                    <span
                      className={`badge ${
                        item.status === 'success'
                          ? 'badge-success'
                          : item.status === 'warning'
                            ? 'badge-warning'
                            : 'badge-error'
                      }`}
                    >
                      {item.succeeded}/{item.targetLanguages?.length || 0} OK
                    </span>
                  </div>

                  <div
                    className="mono muted"
                    style={{
                      fontSize: '0.76rem',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {firstLine || '(empty source snippet)'}
                  </div>
                  <div className="muted" style={{ fontSize: '0.72rem' }}>
                    {formatRelativeTime(item.timestamp)} · {new Date(item.timestamp).toLocaleString()}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setInspectItem(item)}
                  >
                    <Eye size={14} /> Inspect
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => reopenInConverter(item)}
                  >
                    Reopen
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon btn-sm"
                    title="Delete entry"
                    aria-label="Delete history entry"
                    onClick={() => {
                      deleteHistoryEntry(item.id);
                      notify('History entry removed.', 'info');
                    }}
                  >
                    <Trash2 size={14} style={{ color: 'var(--error)' }} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Inspect History Modal */}
      <AnimatePresence>
        {inspectItem && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInspectItem(null)}
          >
            <motion.div
              className="modal-panel modal-xl"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <LanguageIcon langId={inspectItem.sourceLanguage} size={26} />
                  <div>
                    <div style={{ fontWeight: 700 }}>
                      {getLanguage(inspectItem.sourceLanguage)?.name || inspectItem.sourceLanguage} →{' '}
                      {(inspectItem.targetLanguages || []).map((id) => getLanguage(id)?.name || id).join(', ')}
                    </div>
                    <div className="muted" style={{ fontSize: '0.73rem' }}>
                      {new Date(inspectItem.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => reopenInConverter(inspectItem)}>
                    Reopen in Converter
                  </button>
                  <button type="button" className="btn btn-ghost btn-icon btn-sm" onClick={() => setInspectItem(null)}>
                    <X size={18} />
                  </button>
                </div>
              </div>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="output-panel">
                  <div className="output-head">
                    <strong>Source Code ({getLanguage(inspectItem.sourceLanguage)?.name})</strong>
                  </div>
                  <CodeEditor value={inspectItem.sourceCode || ''} language={inspectItem.sourceLanguage} readOnly height="200px" />
                </div>

                {(inspectItem.outputs || []).map((out) => (
                  <div key={out.targetLanguage} className="output-panel">
                    <div className="output-head">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <LanguageIcon langId={out.targetLanguage} size={22} />
                        <strong>{getLanguage(out.targetLanguage)?.name || out.targetLanguage}</strong>
                        <span className={`badge ${out.status === 'success' ? 'badge-success' : out.status === 'warning' ? 'badge-warning' : 'badge-error'}`}>
                          {out.status}
                        </span>
                      </div>
                      {out.code && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => downloadCodeFile(out.code, out.targetLanguage, 'history_export')}
                        >
                          <Download size={13} /> Download
                        </button>
                      )}
                    </div>
                    {out.code ? (
                      <CodeEditor value={out.code} language={out.targetLanguage} readOnly height="220px" />
                    ) : (
                      <div style={{ padding: 14, color: 'var(--error)', fontSize: '0.82rem' }}>
                        {(out.errors || [out.summary || 'No code generated.']).join(' ')}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clear Confirmation Modal */}
      <AnimatePresence>
        {confirmClear && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setConfirmClear(false)}
          >
            <motion.div
              className="modal-panel"
              style={{ maxWidth: 420 }}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h3>Clear Conversion History?</h3>
                <button type="button" className="btn btn-ghost btn-icon btn-sm" onClick={() => setConfirmClear(false)}>
                  <X size={16} />
                </button>
              </div>
              <div className="modal-body">
                <p className="secondary" style={{ fontSize: '0.88rem', lineHeight: 1.55 }}>
                  This permanently deletes all {history.length} saved conversion records from this browser&rsquo;s local storage.
                </p>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfirmClear(false)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    clearHistory();
                    setConfirmClear(false);
                  }}
                >
                  Delete All History
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
