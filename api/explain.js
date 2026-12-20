import { getLanguage, isSupportedLanguage } from '../shared/languages.js';
import { detectLanguage } from '../shared/detectLanguage.js';
import { buildCuratedLineExplanations, findMatchingExample } from '../shared/examples.js';
import {
  buildExplanationPrompts,
  callAiProvider,
  resolveAiConfig,
  validateExplanationPayload,
} from './_lib/aiEngine.js';
import { applySecurityHeaders, handlePreflight, MAX_CODE_CHARS, parseBody } from './_lib/http.js';

export default async function handler(req, res) {
  applySecurityHeaders(res, req);
  if (handlePreflight(req, res)) return;

  if ((req.method || '').toUpperCase() !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed. Use POST.' });
  }

  let body;
  try {
    body = parseBody(req);
  } catch {
    return res.status(400).json({ ok: false, error: 'Invalid JSON request body.' });
  }

  const { code, language = 'auto', exampleId = null } = body || {};

  if (typeof code !== 'string' || !code.trim()) {
    return res.status(400).json({ ok: false, error: 'Please provide code to explain.' });
  }

  if (code.length > MAX_CODE_CHARS) {
    return res.status(413).json({
      ok: false,
      error: `Source code exceeds the maximum limit of ${MAX_CODE_CHARS.toLocaleString()} characters.`,
    });
  }

  const normalizedLang = String(language || 'auto').trim().toLowerCase();
  if (normalizedLang !== 'auto' && !isSupportedLanguage(normalizedLang)) {
    return res.status(400).json({ ok: false, error: `Unsupported language: "${language}".` });
  }

  const detected = detectLanguage(code);
  const resolvedLangId = normalizedLang === 'auto' ? detected.languageId : normalizedLang;
  const resolvedLang = resolvedLangId ? getLanguage(resolvedLangId) : null;
  const config = resolveAiConfig();

  // Live AI Explanation
  if (config.configured) {
    try {
      const { systemPrompt, userPrompt } = buildExplanationPrompts({ code, sourceLang: resolvedLang });
      const rawParsed = await callAiProvider({ config, systemPrompt, userPrompt, temperature: 0.2 });
      const explanation = validateExplanationPayload(rawParsed);

      return res.status(200).json({
        ok: true,
        mode: 'ai',
        provider: config.providerLabel,
        model: config.model,
        detectedLanguage: explanation.detectedLanguage || resolvedLangId,
        detected,
        explanation,
      });
    } catch (err) {
      return res.status(502).json({
        ok: false,
        mode: 'ai',
        error: err?.message || 'AI explanation request failed.',
        detected,
      });
    }
  }

  // Curated Demo Example Explanation
  const matched = findMatchingExample(code, exampleId);
  if (matched) {
    const ex = matched.example;
    const langId = resolvedLangId || matched.matchedLanguage;
    return res.status(200).json({
      ok: true,
      mode: 'demo',
      exampleId: ex.id,
      exampleTitle: ex.title,
      detectedLanguage: langId,
      detected,
      explanation: {
        overview: `${ex.title} (${ex.category}, ${ex.difficulty}): ${ex.description}`,
        complexity: ex.complexity,
        keyConcepts: ex.keyConcepts,
        expectedOutput: ex.expectedOutput,
        edgeCases: ex.edgeCases,
        warnings: [
          'LOCAL DEMO MODE: No AI API key is configured. Showing curated explanation metadata for this built-in example program.',
        ],
        lineByLine: buildCuratedLineExplanations(code, langId),
      },
    });
  }

  // Honest refusal for arbitrary code when AI API key is missing
  return res.status(422).json({
    ok: false,
    mode: 'demo',
    errorCode: 'AI_NOT_CONFIGURED',
    error:
      'Deep AI explanation for arbitrary custom code requires a configured server-side AI API key (GEMINI_API_KEY, OPENAI_API_KEY, ANTHROPIC_API_KEY, OPENROUTER_API_KEY, or AI_PROVIDER=ollama). Local Demo Mode only provides curated explanations for the 8 built-in Example Programs.',
    detectedLanguage: resolvedLangId,
    detected,
    staticSummary: {
      totalLines: code.replace(/\r\n/g, '\n').split('\n').length,
      nonEmptyLines: code.split(/\r?\n/).filter((l) => l.trim()).length,
      characters: code.length,
    },
  });
}
