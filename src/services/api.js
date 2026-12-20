/**
 * Client-side API helpers communicating strictly with our Vercel serverless routes.
 * No secret API keys ever exist or are transmitted from the browser.
 */
async function readJsonSafe(response) {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { ok: false, error: `Unexpected server response (HTTP ${response.status}).` };
  }
}

export async function fetchApiHealth() {
  const res = await fetch('/api/health', { cache: 'no-store' });
  const data = await readJsonSafe(res);
  if (!res.ok) {
    throw new Error(data.error || `Health check failed (HTTP ${res.status}).`);
  }
  return data;
}

export async function convertCodeTargets({ code, sourceLanguage, targetLanguages, options, exampleId, signal }) {
  const res = await fetch('/api/convert', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      code,
      sourceLanguage,
      targetLanguages,
      options,
      exampleId: exampleId || null,
    }),
  });
  const data = await readJsonSafe(res);
  // HTTP 4xx/5xx represent request-level errors (empty code, oversized, unsupported lang)
  if (!res.ok && !Array.isArray(data.results)) {
    throw new Error(data.error || `Conversion failed (HTTP ${res.status}).`);
  }
  return data;
}

export async function explainCodeRequest({ code, language, exampleId, signal }) {
  const res = await fetch('/api/explain', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      code,
      language,
      exampleId: exampleId || null,
    }),
  });
  const data = await readJsonSafe(res);
  return { httpStatus: res.status, ...data };
}
