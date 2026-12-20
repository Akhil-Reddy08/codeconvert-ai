import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  ArrowLeftRight,
  BookOpen,
  Code2,
  Columns2,
  History,
  Layers,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { LANGUAGES, getLanguage } from '../../shared/languages.js';
import { EXAMPLE_PROGRAMS } from '../../shared/examples.js';
import { formatRelativeTime } from '../utils/download.js';
import { useApp } from '../context/AppContext.jsx';
import { GoldAiCoreStage } from '../components/GoldAiCoreStage.jsx';
import { LanguageIcon } from '../components/LanguageIcon.jsx';

const FEATURES = [
  {
    icon: ArrowLeftRight,
    title: 'Multi-Target Conversion',
    desc: 'Convert one source file into C, C++, Java, Rust, Python, Go, and more simultaneously in independent Monaco panels.',
    to: '/convert',
  },
  {
    icon: Columns2,
    title: 'Side-by-Side Comparison',
    desc: 'Compare idioms, typing discipline, memory models, and line counts across languages in one synchronized studio.',
    to: '/compare',
  },
  {
    icon: Sparkles,
    title: 'Line-by-Line Explainer',
    desc: 'Inspect Big-O complexity, predicted output, edge cases, and interactive line explanations synced with Monaco.',
    to: '/explain',
  },
  {
    icon: BookOpen,
    title: 'Cross-Language Atlas',
    desc: 'Master variables, loops, collections, functions, and error handling side-by-side across all 13 supported languages.',
    to: '/learn',
  },
  {
    icon: Code2,
    title: 'Verified Example Library',
    desc: '8 classic algorithms and utilities written identically across all 13 languages — 104 complete runnable samples.',
    to: '/examples',
  },
  {
    icon: ShieldCheck,
    title: 'Zero-Execution Security',
    desc: 'Never executes user code on the server. API keys stay strictly inside environment variables — never in browser JS.',
    to: '/about',
  },
];

export function DashboardPage() {
  const { history, health, settings, setConverterDraft } = useApp();
  const navigate = useNavigate();

  const recent = history.slice(0, 5);
  const fib = EXAMPLE_PROGRAMS.find((e) => e.id === 'fibonacci') || EXAMPLE_PROGRAMS[0];

  const openWithLanguage = (langId) => {
    const sample = fib.code[langId] || getLanguage(langId)?.starterCode || '';
    setConverterDraft((prev) => ({
      ...prev,
      code: sample,
      sourceLanguage: langId,
      targetLanguages: langId === 'c' ? ['cpp', 'rust'] : langId === 'cpp' ? ['c', 'java'] : ['c', 'cpp'],
      exampleId: fib.code[langId] ? fib.id : null,
      results: [],
      lastRunMeta: null,
    }));
    navigate('/convert');
  };

  const reopenHistory = (entry) => {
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
    <div>
      {/* Hero Section with Floating 3D Metallic Gold AI Core */}
      <section className="hero-section">
        <div className="hero-layout">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="hero-eyebrow">
              <span className={`status-dot ${health.aiConfigured ? 'ai' : 'demo'}`} />
              <span>
                {health.loading
                  ? 'Initializing AI Engine'
                  : health.aiConfigured
                    ? `${health.providerLabel || 'Google Gemini'} · Live`
                    : 'Local Demo Mode · 8 Classics'}
              </span>
            </div>

            <h1 className="hero-title">
              Code translation, <span className="gradient-text">refined to gold.</span>
            </h1>

            <p className="hero-desc">
              Write or paste code in any of 13 languages. Convert simultaneously into C, C++, Rust, Java, Python, Go,
              and more with precision Monaco editors, structured insights, and live AI analysis.
            </p>

            <div className="hero-actions">
              <Link to="/convert" className="btn btn-primary btn-lg">
                Start Converting <ArrowRight size={17} />
              </Link>
              <Link to="/examples" className="btn btn-secondary btn-lg">
                <Code2 size={17} /> Example Programs
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <GoldAiCoreStage lightMode={settings.theme === 'light'} />
          </motion.div>
        </div>

        <div className="hero-code-preview">
          <div className="mini-code-card">
            <div className="mini-code-head">
              <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <LanguageIcon langId="python" size={20} /> Python · Source
              </span>
              <span className="badge badge-info">fibonacci.py</span>
            </div>
            <pre>{fib.code.python}</pre>
          </div>
          <div className="mini-code-card">
            <div className="mini-code-head">
              <span style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <LanguageIcon langId="cpp" size={20} /> C++ · Target
              </span>
              <span className="badge badge-success">main.cpp</span>
            </div>
            <pre>{fib.code.cpp}</pre>
          </div>
        </div>
      </section>

      {/* KPI Metrics */}
      <section className="stats-grid" aria-label="Platform metrics">
        <div className="glass-card stat-card">
          <div className="stat-top">
            <span>Total Conversions</span>
            <span className="stat-icon"><Activity size={17} /></span>
          </div>
          <div className="stat-value">{history.length}</div>
          <div className="stat-foot">Saved locally in your browser history</div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-top">
            <span>Supported Languages</span>
            <span className="stat-icon"><Code2 size={17} /></span>
          </div>
          <div className="stat-value">{LANGUAGES.length}</div>
          <div className="stat-foot">Full Monaco syntax highlighting</div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-top">
            <span>Translation Pairs</span>
            <span className="stat-icon"><Layers size={17} /></span>
          </div>
          <div className="stat-value">{LANGUAGES.length * (LANGUAGES.length - 1)}</div>
          <div className="stat-foot">Any-to-any directional pairs</div>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-top">
            <span>Engine Status</span>
            <span className="stat-icon"><Zap size={17} /></span>
          </div>
          <div className="stat-value" style={{ fontSize: '1.35rem', paddingTop: 6, display: 'flex', alignItems: 'center', gap: 9 }}>
            <span className={`status-dot ${health.aiConfigured ? 'ai' : health.online ? 'demo' : 'offline'}`} />
            <span>{health.loading ? 'Checking...' : health.aiConfigured ? 'Live AI' : 'Demo Mode'}</span>
          </div>
          <div className="stat-foot">
            {health.aiConfigured
              ? `${health.providerLabel} · ${health.model}`
              : '8 verified examples · Configure key for arbitrary code'}
          </div>
        </div>
      </section>

      {/* Supported Languages */}
      <section aria-label="Supported programming languages">
        <div className="section-heading">
          <h2>Supported Programming Languages</h2>
          <span className="muted" style={{ fontSize: '0.82rem' }}>
            Click any language to launch the Converter with it selected
          </span>
        </div>

        <div className="lang-showcase-grid">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.id}
              type="button"
              className="glass-card interactive lang-tile"
              onClick={() => openWithLanguage(lang.id)}
            >
              <div className="lang-tile-top">
                <LanguageIcon langId={lang.id} size={30} />
                <span className="mono muted" style={{ fontSize: '0.72rem' }}>{lang.extension}</span>
              </div>
              <div className="lang-tile-name">{lang.name}</div>
              <div className="lang-tile-meta">{lang.paradigm}</div>
            </button>
          ))}
          <Link
            to="/convert"
            className="glass-card interactive lang-tile"
            style={{
              background: 'var(--accent-gradient-soft)',
              borderColor: 'var(--border-accent)',
              justifyContent: 'center',
            }}
          >
            <div className="lang-tile-top">
              <span className="stat-icon" style={{ width: 30, height: 30 }}>
                <ArrowLeftRight size={15} />
              </span>
              <span className="badge badge-accent">156 pairs</span>
            </div>
            <div className="lang-tile-name">Any → Any Converter</div>
            <div className="lang-tile-meta">Launch multi-target workspace →</div>
          </Link>
        </div>
      </section>

      {/* Feature Cards */}
      <section aria-label="Platform capabilities">
        <div className="section-heading">
          <h2>Everything You Need to Translate &amp; Learn</h2>
        </div>
        <div className="features-grid">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <Link key={feat.title} to={feat.to} className="glass-card interactive feature-card">
                <span className="stat-icon" style={{ width: 40, height: 40 }}>
                  <Icon size={20} />
                </span>
                <h3>{feat.title}</h3>
                <p>{feat.desc}</p>
                <span
                  style={{
                    marginTop: 'auto',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: 'var(--accent-blue)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  Open <ArrowRight size={14} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Conversions */}
      <section aria-label="Recent conversions">
        <div className="section-heading">
          <h2>Recent Conversions</h2>
          {history.length > 0 && (
            <Link to="/history" className="btn btn-ghost btn-sm">
              View All History <ArrowRight size={14} />
            </Link>
          )}
        </div>

        {recent.length === 0 ? (
          <div className="glass-card empty-state" style={{ padding: '34px 20px' }}>
            <div className="empty-icon"><History size={22} /></div>
            <h3>No conversions yet</h3>
            <p className="muted" style={{ fontSize: '0.85rem', maxWidth: 420 }}>
              Run your first conversion in the workspace to see it logged here for one-click recall and comparison.
            </p>
            <Link to="/convert" className="btn btn-primary btn-sm">
              Open Code Converter
            </Link>
          </div>
        ) : (
          <div className="glass-card data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Source</th>
                  <th>Targets</th>
                  <th>Mode</th>
                  <th>Status</th>
                  <th>When</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {recent.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <LanguageIcon langId={item.sourceLanguage} size={22} />
                        <span style={{ fontWeight: 600 }}>
                          {getLanguage(item.sourceLanguage)?.name || item.sourceLanguage}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                        {(item.targetLanguages || []).slice(0, 5).map((tid) => (
                          <span key={tid} className="badge">{getLanguage(tid)?.name || tid}</span>
                        ))}
                        {(item.targetLanguages || []).length > 5 && (
                          <span className="badge">+{item.targetLanguages.length - 5}</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${item.mode === 'ai' ? 'badge-accent' : 'badge-warning'}`}>
                        {item.mode === 'ai' ? 'AI' : 'Demo'}
                      </span>
                    </td>
                    <td>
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
                    </td>
                    <td className="muted">{formatRelativeTime(item.timestamp)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => reopenHistory(item)}>
                        Reopen
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
