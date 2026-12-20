import { getLanguage, isSupportedLanguage } from '../shared/languages.js';
import { detectLanguage } from '../shared/detectLanguage.js';
import { findMatchingExample } from '../shared/examples.js';
import {
  buildConversionPrompts,
  callAiProvider,
  resolveAiConfig,
  validateConversionPayload,
} from './_lib/aiEngine.js';
import { applySecurityHeaders, handlePreflight, MAX_CODE_CHARS, parseBody } from './_lib/http.js';

const DEMO_SETUP_HINT =
  'Configure a server-side AI API key (GEMINI_API_KEY, OPENAI_API_KEY, ANTHROPIC_API_KEY, OPENROUTER_API_KEY, or AI_PROVIDER=ollama) in .env.local or Vercel Environment Variables to convert arbitrary code.';

async function convertSingleTarget({ code, sourceLangId, detected, targetLangId, config, options, exampleHint }) {
  const targetLang = getLanguage(targetLangId);
  const sourceLang = sourceLangId ? getLanguage(sourceLangId) : null;
  const startedAt = Date.now();

  // Same-language conversion shortcut (explicit, honest warning)
  if (sourceLangId && sourceLangId === targetLangId && !options?.allowSameLanguageAI) {
    return {
      targetLanguage: targetLangId,
      targetName: targetLang.name,
      extension: targetLang.extension,
      fileName: targetLang.fileName,
      status: 'warning',
      mode: config.mode,
      code,
      summary: `Source and target language are both ${targetLang.name}. Original code returned unchanged.`,
      explanations: [`Skipped translation because input is already written in ${targetLang.name}.`],
      warnings: [`Choose a different target language to translate out of ${targetLang.name}.`],
      unconvertible: [],
      expectedOutput: '',
      detectedLanguage: sourceLangId,
      errors: [],
      durationMs: Date.now() - startedAt,
    };
  }

  // Live AI Provider path
  if (config.configured) {
    try {
      const { systemPrompt, userPrompt } = buildConversionPrompts({
        code,
        sourceLang,
        targetLang,
        preserveComments: options?.preserveComments !== false,
        includeIdioms: options?.includeIdioms !== false,
      });

      const rawParsed = await callAiProvider({ config, systemPrompt, userPrompt, temperature: 0.12 });
      const validated = validateConversionPayload(rawParsed, targetLangId);

      return {
        targetLanguage: targetLangId,
        targetName: targetLang.name,
        extension: targetLang.extension,
        fileName: targetLang.fileName,
        mode: 'ai',
        provider: config.providerLabel,
        model: config.model,
        ...validated,
        detectedLanguage: validated.detectedLanguage || detected.languageId || sourceLangId || null,
        durationMs: Date.now() - startedAt,
      };
    } catch (err) {
      return {
        targetLanguage: targetLangId,
        targetName: targetLang.name,
        extension: targetLang.extension,
        fileName: targetLang.fileName,
        status: 'error',
        mode: 'ai',
        provider: config.providerLabel,
        model: config.model,
        code: '',
        summary: `Conversion to ${targetLang.name} failed.`,
        explanations: [],
        warnings: [],
        unconvertible: [],
        expectedOutput: '',
        detectedLanguage: detected.languageId || sourceLangId || null,
        errors: [err?.message || 'Unexpected AI provider error.'],
        durationMs: Date.now() - startedAt,
      };
    }
  }

  // Clearly labelled Local Demo Mode (NO AI key configured)
  const matched = findMatchingExample(code, exampleHint);
  if (matched && matched.example.code[targetLangId]) {
    const ex = matched.example;
    const warnings = [
      'LOCAL DEMO MODE: No AI API key is configured on the server. This verified output comes from the built-in curated example library.',
    ];
    if (targetLangId === 'c' && ex.id === 'two-sum') {
      warnings.push('C has no hash map in its standard library, so this equivalent uses an O(n^2) nested scan with O(1) extra space.');
    }

    return {
      targetLanguage: targetLangId,
      targetName: targetLang.name,
      extension: targetLang.extension,
      fileName: targetLang.fileName,
      status: 'warning',
      mode: 'demo',
      exampleId: ex.id,
      exampleTitle: ex.title,
      code: ex.code[targetLangId],
      summary: `Verified demo conversion for "${ex.title}" (${getLanguage(matched.matchedLanguage)?.name || 'Source'} → ${targetLang.name}).`,
      explanations: [
        `Matches built-in example "${ex.title}" (${ex.category}, ${ex.difficulty}).`,
        `Complexity: Time ${ex.complexity.time}, Space ${ex.complexity.space}.`,
        `Key concepts preserved: ${ex.keyConcepts.join(', ')}.`,
      ],
      warnings,
      unconvertible: [],
      expectedOutput: ex.expectedOutput,
      detectedLanguage: matched.matchedLanguage,
      errors: [],
      durationMs: Date.now() - startedAt,
    };
  }

  // Arbitrary custom code in Demo Mode -> honest refusal, NEVER fake success
  return {
    targetLanguage: targetLangId,
    targetName: targetLang.name,
    extension: targetLang.extension,
    fileName: targetLang.fileName,
    status: 'error',
    mode: 'demo',
    errorCode: 'AI_NOT_CONFIGURED',
    code: '',
    summary: `Cannot convert arbitrary code to ${targetLang.name} in Local Demo Mode.`,
    explanations: [],
    warnings: [
      'Local Demo Mode only supports unmodified programs from the Example Programs library (8 verified classics across all 13 languages).',
    ],
    unconvertible: [],
    expectedOutput: '',
    detectedLanguage: detected.languageId || sourceLangId || null,
    errors: [
      config.configIssue || 'No AI provider API key is configured on the server.',
      DEMO_SETUP_HINT,
    ],
    durationMs: Date.now() - startedAt,
  };
}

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

  const { code, sourceLanguage = 'auto', targetLanguages, targetLanguage, options = {}, exampleId = null } = body || {};

  if (typeof code !== 'string' || !code.trim()) {
    return res.status(400).json({ ok: false, error: 'Please provide non-empty source code to convert.' });
  }

  if (code.length > MAX_CODE_CHARS) {
    return res.status(413).json({
      ok: false,
      error: `Source code exceeds the maximum limit of ${MAX_CODE_CHARS.toLocaleString()} characters.`,
    });
  }

  // Normalize target list (supports single targetLanguage or array targetLanguages)
  const rawTargets = Array.isArray(targetLanguages)
    ? targetLanguages
    : typeof targetLanguage === 'string'
      ? [targetLanguage]
      : [];

  const uniqueTargets = [...new Set(rawTargets.map((t) => String(t).trim().toLowerCase()).filter(Boolean))];
  if (uniqueTargets.length === 0) {
    return res.status(400).json({ ok: false, error: 'Select at least one target programming language.' });
  }

  const invalidTargets = uniqueTargets.filter((t) => !isSupportedLanguage(t));
  if (invalidTargets.length > 0) {
    return res.status(400).json({
      ok: false,
      error: `Unsupported target language(s): ${invalidTargets.join(', ')}.`,
    });
  }

  if (uniqueTargets.length > 13) {
    return res.status(400).json({ ok: false, error: 'Too many target languages requested.' });
  }

  // Validate source language override or auto-detect
  const normalizedSource = String(sourceLanguage || 'auto').trim().toLowerCase();
  if (normalizedSource !== 'auto' && !isSupportedLanguage(normalizedSource)) {
    return res.status(400).json({
      ok: false,
      error: `Unsupported source language: "${sourceLanguage}".`,
    });
  }

  const detected = detectLanguage(code);
  const resolvedSourceId = normalizedSource === 'auto' ? detected.languageId : normalizedSource;
  const config = resolveAiConfig();

  const results = await Promise.all(
    uniqueTargets.map((targetLangId) =>
      convertSingleTarget({
        code,
        sourceLangId: resolvedSourceId,
        detected,
        targetLangId,
        config,
        options,
        exampleHint: exampleId,
      })
    )
  );

  const succeeded = results.filter((r) => r.status === 'success' || r.status === 'warning').length;
  const failed = results.filter((r) => r.status === 'error').length;

  return res.status(200).json({
    ok: failed < results.length,
    mode: config.mode,
    aiConfigured: config.configured,
    provider: config.providerLabel,
    model: config.model,
    sourceLanguage: {
      requested: normalizedSource,
      resolved: resolvedSourceId,
      resolvedName: resolvedSourceId ? getLanguage(resolvedSourceId)?.name : null,
      detected,
    },
    summary: {
      total: results.length,
      succeeded,
      failed,
    },
    results,
  });
}
