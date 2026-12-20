# CODECONVERT AI

**Universal multi-language programming code converter, explainer, and comparison studio** built with React 19, Vite, Monaco Editor, Framer Motion, Lucide React, and Vercel-compatible serverless functions.

Write or paste code in **any of 13 supported languages**, select one or multiple targets (defaults: **C** and **C++**), and receive equivalent code in separate syntax-highlighted Monaco panels with explanations, warnings, expected output traces, copy, expand, regenerate, and file download controls.

---

## Supported Languages (13)

| Language | Extension | Monaco Highlighting |
| --- | --- | --- |
| Python | `.py` | Yes |
| C | `.c` | Yes |
| C++ | `.cpp` | Yes |
| Java | `.java` | Yes |
| JavaScript | `.js` | Yes |
| TypeScript | `.ts` | Yes |
| C# | `.cs` | Yes |
| Go | `.go` | Yes |
| PHP | `.php` | Yes |
| Ruby | `.rb` | Yes |
| Kotlin | `.kt` | Yes |
| Swift | `.swift` | Yes |
| Rust | `.rs` | Yes |

---

## Key Features

- **Main Code Converter**: Auto-detect source language with confidence score + manual override, large locally bundled Monaco editor, Paste / Clear / Sample buttons, searchable multi-select target picker with checkboxes, Select All / Clear Selection / quick presets, live progress bar, independent Grid & Tabs output panels, Expand fullscreen editor modal, Regenerate per target, Copy & Download with correct file extensions (`Main.java`, `Program.cs`, `main.cpp`, etc.).
- **Real Configurable AI Backend**: Serverless routes in `api/` (`GET /api/health`, `POST /api/convert`, `POST /api/explain`) supporting:
  - Google **Gemini** (`GEMINI_API_KEY`)
  - **OpenAI** (`OPENAI_API_KEY`)
  - **Anthropic Claude** (`ANTHROPIC_API_KEY`)
  - **OpenRouter** (`OPENROUTER_API_KEY`)
  - Local **Ollama** (`AI_PROVIDER=ollama`)
  - Any custom OpenAI-compatible API (`AI_PROVIDER=custom`, `AI_API_KEY`, `AI_BASE_URL`)
- **Honest Local Demo Mode**: When no API key is configured, demo mode is **explicitly labelled** and serves verified, hand-crafted implementations for the **8 curated Example Programs across all 13 languages** (104 runnable snippets). It **refuses to fake conversions** for arbitrary custom code and displays clear setup guidance instead.
- **Security by Design**:
  - Secret API keys remain strictly inside server-side environment variables (never prefixed with `VITE_`, never sent to browser JS).
  - Never executes user-submitted code on the server.
  - Strict request validation, payload caps (60,000 chars), language allowlists, JSON schema validation, and security headers.
- **9 Complete Pages**: Dashboard, Code Converter, Compare Languages, Code Explainer (with clickable line-by-line Monaco highlighting), Learn Programming (cross-language concept atlas), Example Programs, Conversion History (search, filter, inspect, reopen, JSON export), Settings (Dark/Light theme, editor font size, live `/api/health` diagnostics), and About.
- **Keyboard Shortcuts**: `Ctrl+Enter` (Convert / Explain), `Ctrl+Shift+C` (Copy active output), `Ctrl+K` (Quick navigation palette), `?` (Shortcuts dialog), `Esc` (Close dialogs).

---

## Local Development

### Prerequisites
- Node.js **18+** (tested on Node 24)
- npm **9+**

### Exact Commands

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Configure an AI provider key for arbitrary code translation
cp .env.example .env.local
# Edit .env.local and add GEMINI_API_KEY, OPENAI_API_KEY, ANTHROPIC_API_KEY, or OPENROUTER_API_KEY

# 3. Run the app (serves BOTH the React frontend and local /api/* routes!)
npm run dev

# 4. Run automated API & validation tests
npm run test:api

# 5. Build for production
npm run build

# 6. Preview the production build locally (also serves /api/* routes)
npm run preview
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

> **Note:** On Windows PowerShell, use `Copy-Item .env.example .env.local` instead of `cp`.

---

## Environment Variables

Configure these in `.env.local` for local dev, or in **Vercel → Project Settings → Environment Variables** for production:

| Variable | Required | Description |
| --- | --- | --- |
| `AI_PROVIDER` | No (`auto`) | `auto`, `gemini`, `openai`, `anthropic`, `openrouter`, `ollama`, or `custom` |
| `GEMINI_API_KEY` | For Gemini | Google Gemini API key (default model: `gemini-3.5-flash-lite`) |
| `OPENAI_API_KEY` | For OpenAI | OpenAI API key (default model: `gpt-4o-mini`) |
| `ANTHROPIC_API_KEY` | For Anthropic | Anthropic Claude API key (default model: `claude-3-5-sonnet-latest`) |
| `OPENROUTER_API_KEY` | For OpenRouter | OpenRouter API key (default model: `openai/gpt-4o-mini`) |
| `AI_API_KEY` | For Custom | Overrides provider-specific key |
| `AI_MODEL` | No | Overrides default model for selected provider |
| `AI_BASE_URL` | For Custom | OpenAI-compatible base URL (e.g., `https://api.example.com/v1`) |
| `AI_TIMEOUT_MS` | No (`45000`) | Upstream AI timeout in milliseconds |
| `ALLOWED_ORIGINS` | No | Optional comma-separated CORS origin allowlist |

> **Never** commit `.env.local` or real keys to GitHub. `.gitignore` already excludes all `.env*` files except `.env.example`.

---

## Deploying to GitHub & Vercel

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: CODECONVERT AI"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. **Import into Vercel**:
   - Go to [vercel.com/new](https://vercel.com/new) and import your GitHub repository.
   - Framework Preset: **Vite** (auto-detected).
   - Build Command: `npm run build`.
   - Output Directory: `dist`.
   - Serverless API routes in `api/` (`health.js`, `convert.js`, `explain.js`) and `vercel.json` SPA rewrites work automatically out of the box.
3. **Add Environment Variables in Vercel**:
   - Open **Project Settings → Environment Variables**.
   - Add `GEMINI_API_KEY` (or your preferred provider key) for Production / Preview / Development.
   - Trigger a **Redeploy** so the live AI translation engine activates.

---

## Project Structure

```text
├── api/
│   ├── _lib/
│   │   ├── aiEngine.js      # Provider resolver, JSON validator, prompt builder
│   │   └── http.js          # Security headers, body parsing & payload limits
│   ├── convert.js           # POST /api/convert (AI + honest Demo Mode)
│   ├── explain.js           # POST /api/explain (AI + curated Demo Mode)
│   └── health.js            # GET /api/health (never exposes secret keys)
├── shared/
│   ├── detectLanguage.js    # Deterministic heuristic language detector
│   ├── examples.js          # Library index & Demo Mode fingerprint matcher
│   ├── examplesPartA.js     # Hello World, Fibonacci, Prime, Factorial × 13 langs
│   ├── examplesPartB.js     # FizzBuzz, Binary Search, Palindrome, Two Sum × 13 langs
│   ├── languages.js         # 13-language metadata registry
│   └── learnConcepts.js     # Cross-language syntax atlas snippets
├── src/
│   ├── components/          # Layout, CodeEditor, OutputPanel, BrandLogo, Toasts, Modals
│   ├── context/AppContext.jsx
│   ├── pages/               # All 9 application pages
│   ├── services/api.js      # Client fetch helpers for /api/*
│   ├── styles/index.css     # Obsidian/charcoal + light theme design system
│   └── utils/               # Monaco local worker setup, copy/download utilities
├── tests/
│   └── api-test.mjs         # Automated API & integrity verification suite
├── public/logo.svg
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── vercel.json
└── vite.config.js           # Vite config + local /api serverless middleware
```
