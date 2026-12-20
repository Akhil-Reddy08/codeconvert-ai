import React from 'react';
import {
  CheckCircle2,
  Keyboard,
  Moon,
  RefreshCw,
  RotateCcw,
  Server,
  ShieldCheck,
  Sun,
  Trash2,
} from 'lucide-react';
import { LANGUAGES } from '../../shared/languages.js';
import { useApp } from '../context/AppContext.jsx';
import { CodeEditor } from '../components/CodeEditor.jsx';
import { SHORTCUTS } from '../components/CommandModal.jsx';

const PREVIEW_CODE = `def greet(name):
    return f"Hello, {name}!"

print(greet("CODECONVERT AI"))`;

export function SettingsPage() {
  const {
    settings,
    updateSettings,
    resetSettings,
    health,
    refreshHealth,
    history,
    clearHistory,
    notify,
  } = useApp();

  const toggleDefaultTarget = (langId) => {
    const exists = settings.defaultTargets.includes(langId);
    if (exists && settings.defaultTargets.length === 1) {
      notify('Keep at least one default target language selected.', 'warning');
      return;
    }
    const next = exists
      ? settings.defaultTargets.filter((id) => id !== langId)
      : [...settings.defaultTargets, langId];
    updateSettings({ defaultTargets: next });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h1>Settings &amp; Diagnostics</h1>
          <p>
            Customize editor typography, theme, default targets, conversion preferences, and verify your server-side AI provider connection.
          </p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={resetSettings}>
          <RotateCcw size={14} /> Reset Defaults
        </button>
      </div>

      <div className="settings-grid">
        {/* Appearance & Editor */}
        <section className="glass-card" style={{ padding: 20 }}>
          <h2 style={{ fontSize: '1.08rem', marginBottom: 10 }}>Appearance &amp; Editor</h2>

          <div className="setting-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Interface Theme</div>
              <div className="muted" style={{ fontSize: '0.76rem' }}>Applies across UI and Monaco Editor</div>
            </div>
            <div className="segmented">
              <button
                type="button"
                className={settings.theme === 'dark' ? 'active' : ''}
                onClick={() => updateSettings({ theme: 'dark' })}
              >
                <Moon size={13} /> Dark
              </button>
              <button
                type="button"
                className={settings.theme === 'light' ? 'active' : ''}
                onClick={() => updateSettings({ theme: 'light' })}
              >
                <Sun size={13} /> Light
              </button>
            </div>
          </div>

          <div className="setting-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Editor Font Size</div>
                <div className="muted" style={{ fontSize: '0.76rem' }}>Adjust readability (11px – 24px)</div>
              </div>
              <span className="badge badge-accent mono">{settings.fontSize}px</span>
            </div>
            <input
              id="setting-font-size"
              name="editorFontSize"
              type="range"
              min={11}
              max={24}
              value={settings.fontSize}
              onChange={(e) => updateSettings({ fontSize: Number(e.target.value) })}
              style={{ width: '100%', accentColor: 'var(--accent-purple)' }}
              aria-label="Editor font size"
            />
          </div>

          <div className="setting-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Word Wrap</div>
              <div className="muted" style={{ fontSize: '0.76rem' }}>Wrap long lines inside Monaco panels</div>
            </div>
            <label className="switch">
              <input
                id="setting-word-wrap"
                name="editorWordWrap"
                type="checkbox"
                checked={settings.wordWrap === 'on'}
                onChange={(e) => updateSettings({ wordWrap: e.target.checked ? 'on' : 'off' })}
              />
              <span className="switch-slider" />
            </label>
          </div>

          <div className="setting-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Minimap</div>
              <div className="muted" style={{ fontSize: '0.76rem' }}>Show code overview strip on right side</div>
            </div>
            <label className="switch">
              <input
                id="setting-minimap"
                name="editorMinimap"
                type="checkbox"
                checked={settings.minimap}
                onChange={(e) => updateSettings({ minimap: e.target.checked })}
              />
              <span className="switch-slider" />
            </label>
          </div>

          <div className="setting-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Line Numbers</div>
              <div className="muted" style={{ fontSize: '0.76rem' }}>Display gutter line numbering</div>
            </div>
            <label className="switch">
              <input
                id="setting-line-numbers"
                name="editorLineNumbers"
                type="checkbox"
                checked={settings.lineNumbers === 'on'}
                onChange={(e) => updateSettings({ lineNumbers: e.target.checked ? 'on' : 'off' })}
              />
              <span className="switch-slider" />
            </label>
          </div>

          <div className="setting-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Tab Size</div>
              <div className="muted" style={{ fontSize: '0.76rem' }}>Spaces per indentation level</div>
            </div>
            <div className="segmented">
              <button
                type="button"
                className={settings.tabSize === 2 ? 'active' : ''}
                onClick={() => updateSettings({ tabSize: 2 })}
              >
                2 spaces
              </button>
              <button
                type="button"
                className={settings.tabSize === 4 ? 'active' : ''}
                onClick={() => updateSettings({ tabSize: 4 })}
              >
                4 spaces
              </button>
            </div>
          </div>

          <div style={{ marginTop: 14, borderRadius: 10, overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
            <CodeEditor value={PREVIEW_CODE} language="python" readOnly height="125px" />
          </div>
        </section>

        {/* Conversion Preferences */}
        <section className="glass-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 style={{ fontSize: '1.08rem' }}>Conversion Defaults</h2>

          <div className="setting-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Default Output Layout</div>
              <div className="muted" style={{ fontSize: '0.76rem' }}>Grid cards or tabbed single view</div>
            </div>
            <div className="segmented">
              <button
                type="button"
                className={settings.defaultOutputView === 'grid' ? 'active' : ''}
                onClick={() => updateSettings({ defaultOutputView: 'grid' })}
              >
                Grid
              </button>
              <button
                type="button"
                className={settings.defaultOutputView === 'tabs' ? 'active' : ''}
                onClick={() => updateSettings({ defaultOutputView: 'tabs' })}
              >
                Tabs
              </button>
            </div>
          </div>

          <div className="setting-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Preserve Comments</div>
              <div className="muted" style={{ fontSize: '0.76rem' }}>Instruct AI to translate helpful comments</div>
            </div>
            <label className="switch">
              <input
                id="setting-preserve-comments"
                name="preserveComments"
                type="checkbox"
                checked={settings.preserveComments}
                onChange={(e) => updateSettings({ preserveComments: e.target.checked })}
              />
              <span className="switch-slider" />
            </label>
          </div>

          <div className="setting-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Prefer Idiomatic Style</div>
              <div className="muted" style={{ fontSize: '0.76rem' }}>Use modern target-language idioms vs literal style</div>
            </div>
            <label className="switch">
              <input
                id="setting-include-idioms"
                name="includeIdioms"
                type="checkbox"
                checked={settings.includeIdioms}
                onChange={(e) => updateSettings({ includeIdioms: e.target.checked })}
              />
              <span className="switch-slider" />
            </label>
          </div>

          <div className="setting-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Auto-Detect by Default</div>
              <div className="muted" style={{ fontSize: '0.76rem' }}>Start Converter in auto-detect mode</div>
            </div>
            <label className="switch">
              <input
                id="setting-auto-detect"
                name="autoDetectDefault"
                type="checkbox"
                checked={settings.autoDetectDefault}
                onChange={(e) => updateSettings({ autoDetectDefault: e.target.checked })}
              />
              <span className="switch-slider" />
            </label>
          </div>

          <div style={{ paddingTop: 8 }}>
            <div style={{ fontWeight: 600, fontSize: '0.86rem', marginBottom: 8 }}>Default Target Languages</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {LANGUAGES.map((lang) => {
                const selected = settings.defaultTargets.includes(lang.id);
                return (
                  <button
                    key={lang.id}
                    type="button"
                    className={`badge ${selected ? 'badge-accent' : ''}`}
                    style={{ cursor: 'pointer', padding: '5px 10px' }}
                    onClick={() => toggleDefaultTarget(lang.id)}
                  >
                    {selected && <CheckCircle2 size={11} />}
                    {lang.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ marginTop: 'auto', paddingTop: 14, borderTop: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <span className="muted" style={{ fontSize: '0.8rem' }}>Local history entries: <strong>{history.length}</strong></span>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              disabled={history.length === 0}
              onClick={clearHistory}
            >
              <Trash2 size={13} /> Clear History
            </button>
          </div>
        </section>
      </div>

      {/* Server-Side AI Backend Diagnostics */}
      <section className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
            <span className="stat-icon" style={{ width: 38, height: 38 }}>
              <Server size={18} />
            </span>
            <div>
              <h2 style={{ fontSize: '1.12rem' }}>AI Engine &amp; Gemini Connection</h2>
              <div className="muted" style={{ fontSize: '0.76rem', marginTop: 2 }}>
                Live server-side diagnostics from <code className="mono">/api/health</code>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className={`badge ${health.aiConfigured ? 'badge-accent' : health.online ? 'badge-warning' : 'badge-error'}`}>
              <span className={`status-dot ${health.aiConfigured ? 'ai' : health.online ? 'demo' : 'offline'}`} />
              {health.loading ? 'Checking...' : health.aiConfigured ? `${health.providerLabel} Active` : 'Demo Mode'}
            </span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={refreshHealth} disabled={health.loading}>
              <RefreshCw size={14} className={health.loading ? 'spin' : ''} /> Re-check
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
          <div style={{ padding: 12, borderRadius: 10, background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
            <div className="muted" style={{ fontSize: '0.72rem' }}>API Reachable</div>
            <div style={{ fontWeight: 700, marginTop: 4, color: health.online ? 'var(--success)' : 'var(--error)' }}>
              {health.loading ? 'Checking...' : health.online ? 'Online' : 'Offline'}
            </div>
          </div>
          <div style={{ padding: 12, borderRadius: 10, background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
            <div className="muted" style={{ fontSize: '0.72rem' }}>Active Mode</div>
            <div style={{ fontWeight: 700, marginTop: 4, color: health.aiConfigured ? 'var(--success)' : 'var(--warning)' }}>
              {health.aiConfigured ? 'Live AI Translation' : 'Local Demo Mode'}
            </div>
          </div>
          <div style={{ padding: 12, borderRadius: 10, background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
            <div className="muted" style={{ fontSize: '0.72rem' }}>Provider</div>
            <div style={{ fontWeight: 700, marginTop: 4 }}>{health.providerLabel || 'None configured'}</div>
          </div>
          <div style={{ padding: 12, borderRadius: 10, background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
            <div className="muted" style={{ fontSize: '0.72rem' }}>Model</div>
            <div className="mono" style={{ fontWeight: 600, fontSize: '0.82rem', marginTop: 4 }}>
              {health.model || '—'}
            </div>
          </div>
        </div>

        <div className="banner banner-info">
          <ShieldCheck size={18} />
          <div style={{ fontSize: '0.81rem', lineHeight: 1.55 }}>
            <strong>Security Design:</strong> Secret API keys are <strong>never</strong> entered into or stored inside the browser.
            Configure one of the following environment variables in <code className="mono">.env.local</code> (local dev) or{' '}
            <strong>Vercel Project Settings → Environment Variables</strong> (production), then restart the dev server or redeploy:
          </div>
        </div>

        <pre
          style={{
            margin: 0,
            padding: 14,
            borderRadius: 12,
            background: 'var(--bg-input)',
            border: '1px solid var(--border-subtle)',
            fontSize: '0.78rem',
            lineHeight: 1.6,
            overflowX: 'auto',
            color: 'var(--text-secondary)',
          }}
        >{`# Option 1: Google Gemini (recommended)
GEMINI_API_KEY=your_key_here

# Option 2: OpenAI
OPENAI_API_KEY=your_key_here

# Option 3: Anthropic Claude
ANTHROPIC_API_KEY=your_key_here

# Option 4: OpenRouter
OPENROUTER_API_KEY=your_key_here

# Option 5: Local Ollama (free offline local model)
AI_PROVIDER=ollama
AI_MODEL=qwen2.5-coder:7b`}</pre>

        <div className="glass-card" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, background: 'var(--bg-elevated)' }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            <strong style={{ color: 'var(--text-primary)' }}>CODECONVERT AI Studio</strong> · Universal 13-language IDE · Zero server code execution
          </div>
          <span className="badge badge-accent mono">v1.0.0</span>
        </div>

        {health.configIssue && (
          <div className="banner banner-warning">
            <span>{health.configIssue}</span>
          </div>
        )}
      </section>

      {/* Keyboard Shortcuts Reference */}
      <section className="glass-card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 12 }}>
          <Keyboard size={18} style={{ color: 'var(--accent-purple)' }} />
          <h2 style={{ fontSize: '1.08rem' }}>Keyboard Shortcuts</h2>
        </div>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Action</th>
                <th>Shortcut</th>
              </tr>
            </thead>
            <tbody>
              {SHORTCUTS.map((sc) => (
                <tr key={sc.desc}>
                  <td>{sc.desc}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 5 }}>
                      {sc.keys.map((k) => <span key={k} className="kbd">{k}</span>)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
