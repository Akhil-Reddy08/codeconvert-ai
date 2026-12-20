import { LANGUAGES } from '../shared/languages.js';
import { EXAMPLE_PROGRAMS } from '../shared/examples.js';
import { resolveAiConfig } from './_lib/aiEngine.js';
import { applySecurityHeaders, handlePreflight } from './_lib/http.js';

export default async function handler(req, res) {
  applySecurityHeaders(res, req);
  if (handlePreflight(req, res)) return;

  if ((req.method || '').toUpperCase() !== 'GET') {
    return res.status(405).json({ ok: false, error: 'Method not allowed. Use GET.' });
  }

  const config = resolveAiConfig();

  return res.status(200).json({
    ok: true,
    service: 'CODECONVERT AI API',
    version: '1.0.0',
    mode: config.mode,
    aiConfigured: config.configured,
    provider: config.provider,
    providerLabel: config.providerLabel,
    model: config.model,
    configIssue: config.configIssue || null,
    supportedLanguageCount: LANGUAGES.length,
    supportedLanguages: LANGUAGES.map((l) => l.id),
    demoExamples: EXAMPLE_PROGRAMS.map((ex) => ({ id: ex.id, title: ex.title, category: ex.category })),
    executesUserCode: false,
    timestamp: new Date().toISOString(),
  });
}
