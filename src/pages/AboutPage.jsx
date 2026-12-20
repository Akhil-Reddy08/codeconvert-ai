import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Cpu,
  Globe,
  Lock,
  Rocket,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { LANGUAGES } from '../../shared/languages.js';
import { BrandLogo } from '../components/BrandLogo.jsx';
import { LanguageIcon } from '../components/LanguageIcon.jsx';

const PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Zero Code Execution',
    desc: 'User-submitted code is treated strictly as passive text data. CODECONVERT AI never compiles, evals, or executes user code on the server.',
  },
  {
    icon: Lock,
    title: 'Server-Only API Secrets',
    desc: 'Provider keys (GEMINI_API_KEY, OPENAI_API_KEY, ANTHROPIC_API_KEY, OPENROUTER_API_KEY) remain strictly inside server environment variables.',
  },
  {
    icon: Sparkles,
    title: 'Honest Validation & Demo Mode',
    desc: 'Responses are strictly JSON-validated. When no AI key is configured, Local Demo Mode clearly labels verified examples and never fakes arbitrary conversions.',
  },
  {
    icon: Rocket,
    title: 'GitHub & Vercel Ready',
    desc: 'Ships with Vercel serverless routes (/api/convert, /api/explain, /api/health), vercel.json SPA rewrites, .env.example, and clean Vite dev middleware.',
  },
];

export function AboutPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <section className="hero-section" style={{ padding: '32px 30px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
          <BrandLogo size={50} />
          <div>
            <h1 style={{ fontSize: '2rem' }}>
              <span className="gradient-text">CODECONVERT AI</span>
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
              Universal Multi-Language Code Studio · Luxury Edition
            </p>
          </div>
        </div>
        <p className="secondary" style={{ maxWidth: 740, fontSize: '0.96rem', lineHeight: 1.65 }}>
          Built for developers, students, and polyglot engineering teams, CODECONVERT AI lets you write or paste code in any
          supported language and translate it simultaneously into one or multiple target languages — complete with syntax-highlighted
          Monaco editors, explanations, caveats, warnings, and one-click file downloads.
        </p>
        <div className="hero-actions">
          <Link to="/convert" className="btn btn-primary">
            Launch Converter <ArrowRight size={16} />
          </Link>
          <Link to="/settings" className="btn btn-secondary">
            Check API Diagnostics
          </Link>
        </div>
      </section>

      <section className="features-grid" style={{ marginBottom: 0 }}>
        {PILLARS.map((p) => {
          const Icon = p.icon;
          return (
            <div key={p.title} className="glass-card feature-card">
              <span className="stat-icon" style={{ width: 40, height: 40 }}>
                <Icon size={20} />
              </span>
              <h3>{p.title}</h3>
              <p>{p.desc}</p>
            </div>
          );
        })}
      </section>

      <section className="glass-card" style={{ padding: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 12 }}>
          <Cpu size={18} style={{ color: 'var(--accent-blue)' }} />
          <h2 style={{ fontSize: '1.12rem' }}>Architecture Stack</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          {[
            ['Frontend', 'React 19 + Vite 6 + React Router 7'],
            ['Code Editor', 'Monaco Editor (locally bundled workers)'],
            ['Design System', 'Modern CSS tokens, Glassmorphism, Dark/Light'],
            ['Motion & Icons', 'Framer Motion + Lucide React'],
            ['Backend API', 'Vercel Serverless Functions (Node ESM)'],
            ['AI Providers', 'Gemini, OpenAI, Anthropic, OpenRouter, Ollama'],
          ].map(([label, value]) => (
            <div
              key={label}
              style={{
                padding: 12,
                borderRadius: 10,
                background: 'var(--bg-input)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div className="muted" style={{ fontSize: '0.72rem', fontWeight: 600 }}>{label}</div>
              <div style={{ fontSize: '0.86rem', fontWeight: 600, marginTop: 4 }}>{value}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="glass-card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 9 }}>
          <Globe size={18} style={{ color: 'var(--accent-purple)' }} />
          <h2 style={{ fontSize: '1.12rem' }}>Supported Languages Matrix ({LANGUAGES.length})</h2>
        </div>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Language</th>
                <th>Extension</th>
                <th>Paradigm</th>
                <th>Typing</th>
                <th>Memory Model</th>
              </tr>
            </thead>
            <tbody>
              {LANGUAGES.map((lang) => (
                <tr key={lang.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <LanguageIcon langId={lang.id} size={24} />
                      <strong>{lang.name}</strong>
                    </div>
                  </td>
                  <td className="mono">{lang.extension}</td>
                  <td className="secondary">{lang.paradigm}</td>
                  <td className="secondary">{lang.typing}</td>
                  <td className="secondary">{lang.memory}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
