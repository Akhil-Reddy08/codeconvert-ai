import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Lightweight .env loader for local Vite dev server so API routes see
 * server-only keys (GEMINI_API_KEY, OPENAI_API_KEY, etc.) without exposing
 * them to client bundles (only VITE_* vars reach the browser).
 */
function loadLocalEnv(rootDir) {
  const fileValues = new Map();
  for (const filename of ['.env', '.env.local']) {
    const filePath = path.join(rootDir, filename);
    if (!fs.existsSync(filePath)) continue;
    const content = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIndex = line.indexOf('=');
      if (eqIndex <= 0) continue;
      const key = line.slice(0, eqIndex).trim().replace(/^export\s+/, '');
      let value = line.slice(eqIndex + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      // .env.local overrides .env values cleanly
      fileValues.set(key, value);
    }
  }
  for (const [key, value] of fileValues.entries()) {
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

/**
 * Vite middleware plugin that serves Vercel-style serverless functions in /api
 * during `npm run dev` and `npm run preview`.
 */
function localApiPlugin() {
  const routes = new Map([
    ['/api/health', () => import('./api/health.js')],
    ['/api/convert', () => import('./api/convert.js')],
    ['/api/explain', () => import('./api/explain.js')],
  ]);

  const attach = (middlewares) => {
    middlewares.use(async (req, res, next) => {
      if (!req.url) return next();
      const urlObj = new URL(req.url, 'http://localhost');
      const loader = routes.get(urlObj.pathname);
      if (!loader) return next();

      try {
        // Parse JSON body for POST/PUT/PATCH requests if not already parsed
        if (['POST', 'PUT', 'PATCH'].includes((req.method || '').toUpperCase()) && req.body === undefined) {
          const chunks = [];
          let totalBytes = 0;
          const maxBytes = 512 * 1024;
          for await (const chunk of req) {
            totalBytes += chunk.length;
            if (totalBytes > maxBytes) {
              res.statusCode = 413;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ ok: false, error: 'Request payload too large (limit: 512 KB).' }));
              return;
            }
            chunks.push(chunk);
          }
          const rawBody = Buffer.concat(chunks).toString('utf8');
          if (rawBody.trim()) {
            try {
              req.body = JSON.parse(rawBody);
            } catch {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ ok: false, error: 'Invalid JSON request body.' }));
              return;
            }
          } else {
            req.body = {};
          }
        }

        // Attach Express/Vercel-compatible response helpers
        if (typeof res.status !== 'function') {
          res.status = (code) => {
            res.statusCode = code;
            return res;
          };
        }
        if (typeof res.json !== 'function') {
          res.json = (payload) => {
            if (!res.getHeader('Content-Type')) {
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
            }
            res.end(JSON.stringify(payload));
            return res;
          };
        }

        req.query = Object.fromEntries(urlObj.searchParams.entries());

        const mod = await loader();
        const handler = mod.default;
        await handler(req, res);
      } catch (err) {
        console.error('[localApiPlugin]', err);
        if (!res.writableEnded) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ ok: false, error: 'Internal server error.' }));
        }
      }
    });
  };

  return {
    name: 'codeconvert-local-api',
    configResolved(config) {
      loadLocalEnv(config.root);
    },
    configureServer(server) {
      attach(server.middlewares);
    },
    configurePreviewServer(server) {
      attach(server.middlewares);
    },
  };
}

export default defineConfig({
  plugins: [react(), localApiPlugin()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 4000,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion', 'lucide-react'],
          monaco: ['monaco-editor', '@monaco-editor/react'],
          three: ['three', '@react-three/fiber'],
        },
      },
    },
  },
  server: {
    port: 5173,
    strictPort: false,
  },
});
