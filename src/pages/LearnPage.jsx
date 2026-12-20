import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftRight, BookOpen, Check, Copy, Info } from 'lucide-react';
import { getLanguage, LANGUAGES } from '../../shared/languages.js';
import { LEARN_CONCEPTS } from '../../shared/learnConcepts.js';
import { copyToClipboard } from '../utils/download.js';
import { useApp } from '../context/AppContext.jsx';
import { CodeEditor } from '../components/CodeEditor.jsx';
import { LanguageIcon } from '../components/LanguageIcon.jsx';

export function LearnPage() {
  const { setConverterDraft, notify } = useApp();
  const navigate = useNavigate();

  const [conceptId, setConceptId] = useState(LEARN_CONCEPTS[0].id);
  const [leftLang, setLeftLang] = useState('python');
  const [rightLang, setRightLang] = useState('rust');
  const [copiedKey, setCopiedKey] = useState(null);

  const concept = LEARN_CONCEPTS.find((c) => c.id === conceptId) || LEARN_CONCEPTS[0];

  const handleCopy = async (key, code, langId) => {
    try {
      await copyToClipboard(code);
      setCopiedKey(key);
      notify(`Copied ${getLanguage(langId)?.name} syntax example.`, 'success');
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      notify('Copy failed.', 'error');
    }
  };

  const tryInConverter = (langId, targetId) => {
    setConverterDraft({
      code: concept.snippets[langId] || '',
      sourceLanguage: langId,
      targetLanguages: [targetId],
      exampleId: null,
      results: [],
      lastRunMeta: null,
    });
    navigate('/convert');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h1>Learn Programming Across Languages</h1>
          <p>
            Transfer mental models faster by comparing core syntax patterns side-by-side between any two of our 13 supported languages.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => tryInConverter(leftLang, rightLang)}
        >
          <ArrowLeftRight size={14} /> Try in Converter
        </button>
      </div>

      {/* Concept Selector Tabs */}
      <div className="tab-strip" role="tablist" aria-label="Programming concepts">
        {LEARN_CONCEPTS.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={c.id === concept.id}
            className={`tab-btn ${c.id === concept.id ? 'active' : ''}`}
            onClick={() => setConceptId(c.id)}
          >
            <BookOpen size={14} /> {c.title}
          </button>
        ))}
      </div>

      {/* Active Concept Intro */}
      <div className="glass-card" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ fontSize: '1.22rem' }}>{concept.title}</h2>
            <p className="secondary" style={{ fontSize: '0.88rem', marginTop: 4 }}>{concept.summary}</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <select
              id="learn-left-lang"
              name="learnLeftLanguage"
              className="select"
              style={{ width: 'auto', padding: '6px 10px', fontSize: '0.83rem' }}
              value={leftLang}
              onChange={(e) => setLeftLang(e.target.value)}
              aria-label="First language"
            >
              {LANGUAGES.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
            <span className="muted" style={{ fontSize: '0.8rem', fontWeight: 700 }}>vs</span>
            <select
              id="learn-right-lang"
              name="learnRightLanguage"
              className="select"
              style={{ width: 'auto', padding: '6px 10px', fontSize: '0.83rem' }}
              value={rightLang}
              onChange={(e) => setRightLang(e.target.value)}
              aria-label="Second language"
            >
              {LANGUAGES.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>
        </div>
        <div className="banner banner-info" style={{ padding: '9px 12px' }}>
          <Info size={15} />
          <span style={{ fontSize: '0.8rem' }}>{concept.note}</span>
        </div>
      </div>

      {/* Side-by-side Monaco Panels */}
      <div className="compare-grid cols-2">
        {[
          { key: 'left', id: leftLang },
          { key: 'right', id: rightLang },
        ].map(({ key, id }) => {
          const lang = getLanguage(id);
          const snippet = concept.snippets[id] || '';
          return (
            <div key={key} className="output-panel">
              <div className="output-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                  <LanguageIcon langId={id} size={26} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{lang?.name}</div>
                    <div className="muted" style={{ fontSize: '0.72rem' }}>{lang?.typing}</div>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleCopy(key, snippet, id)}
                >
                  {copiedKey === key ? <Check size={14} style={{ color: 'var(--success)' }} /> : <Copy size={14} />}
                  {copiedKey === key ? 'Copied' : 'Copy'}
                </button>
              </div>
              <CodeEditor value={snippet} language={id} readOnly height="200px" />
            </div>
          );
        })}
      </div>

      {/* Quick Cheat Sheet Across All 13 Languages */}
      <section>
        <div className="section-heading">
          <h2>All 13 Languages — {concept.title}</h2>
        </div>
        <div className="examples-grid">
          {LANGUAGES.map((lang) => {
            const snippet = concept.snippets[lang.id] || '';
            const cKey = `grid-${lang.id}`;
            return (
              <div key={lang.id} className="glass-card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <div className="output-head" style={{ padding: '9px 12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <LanguageIcon langId={lang.id} size={22} />
                    <span style={{ fontWeight: 600, fontSize: '0.86rem' }}>{lang.name}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon btn-sm"
                      title={`Compare ${lang.name} on top`}
                      onClick={() => setRightLang(lang.id)}
                    >
                      <ArrowLeftRight size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon btn-sm"
                      title={`Copy ${lang.name} snippet`}
                      onClick={() => handleCopy(cKey, snippet, lang.id)}
                    >
                      {copiedKey === cKey ? <Check size={13} style={{ color: 'var(--success)' }} /> : <Copy size={13} />}
                    </button>
                  </div>
                </div>
                <pre
                  style={{
                    margin: 0,
                    padding: '12px 14px',
                    fontSize: '0.75rem',
                    lineHeight: 1.5,
                    color: 'var(--text-secondary)',
                    background: 'var(--bg-input)',
                    overflowX: 'auto',
                    flex: 1,
                  }}
                >
                  {snippet}
                </pre>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
