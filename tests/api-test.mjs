import assert from 'node:assert/strict';
import healthHandler from '../api/health.js';
import convertHandler from '../api/convert.js';
import explainHandler from '../api/explain.js';
import { LANGUAGES } from '../shared/languages.js';
import { detectLanguage } from '../shared/detectLanguage.js';
import { EXAMPLE_PROGRAMS } from '../shared/examples.js';
import { extractJsonObject, stripOuterCodeFences, validateConversionPayload, validateExplanationPayload } from '../api/_lib/aiEngine.js';

function createMockRes() {
  const headers = {};
  return {
    statusCode: 200,
    headers,
    body: null,
    ended: false,
    setHeader(k, v) { headers[k.toLowerCase()] = v; },
    getHeader(k) { return headers[k.toLowerCase()]; },
    status(code) { this.statusCode = code; return this; },
    json(payload) { this.body = payload; this.ended = true; return this; },
    end(payload) { if (payload) this.body = payload; this.ended = true; return this; },
  };
}

let passed = 0;
async function test(name, fn) {
  await fn();
  console.log(`PASS: ${name}`);
  passed += 1;
}

// Clear any inherited AI env vars so Demo Mode tests are deterministic
for (const key of ['AI_PROVIDER', 'AI_API_KEY', 'GEMINI_API_KEY', 'OPENAI_API_KEY', 'ANTHROPIC_API_KEY', 'OPENROUTER_API_KEY', 'AI_BASE_URL']) {
  delete process.env[key];
}

await test('All 13 languages exist in every curated example program', () => {
  assert.equal(LANGUAGES.length, 13);
  assert.equal(EXAMPLE_PROGRAMS.length, 8);
  for (const ex of EXAMPLE_PROGRAMS) {
    for (const lang of LANGUAGES) {
      assert.ok(ex.code[lang.id] && ex.code[lang.id].trim().length > 10, `Missing ${lang.id} in ${ex.id}`);
      // Catch accidental double-escaped JS template literals
      assert.ok(!ex.code[lang.id].includes('\\${'), `Unexpected escaped interpolation in ${ex.id}/${lang.id}`);
    }
  }
});

await test('Language detector accurately detects all 13 example snippets', () => {
  const fib = EXAMPLE_PROGRAMS.find((e) => e.id === 'fibonacci');
  for (const lang of LANGUAGES) {
    const det = detectLanguage(fib.code[lang.id]);
    assert.equal(det.languageId, lang.id, `Expected ${lang.id}, got ${det.languageId} (scores: ${JSON.stringify(det.scores)})`);
  }
});

await test('GET /api/health returns demo mode without exposing secrets', async () => {
  const req = { method: 'GET', headers: {} };
  const res = createMockRes();
  await healthHandler(req, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.mode, 'demo');
  assert.equal(res.body.aiConfigured, false);
  assert.equal(res.body.executesUserCode, false);
  assert.equal(res.body.supportedLanguageCount, 13);
  assert.equal(res.headers['x-content-type-options'], 'nosniff');
});

await test('POST /api/convert converts curated Fibonacci example from Python to C & C++ in Demo Mode', async () => {
  const fib = EXAMPLE_PROGRAMS.find((e) => e.id === 'fibonacci');
  const req = {
    method: 'POST',
    headers: {},
    body: {
      code: fib.code.python,
      sourceLanguage: 'auto',
      targetLanguages: ['c', 'cpp'],
    },
  };
  const res = createMockRes();
  await convertHandler(req, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.mode, 'demo');
  assert.equal(res.body.sourceLanguage.resolved, 'python');
  assert.equal(res.body.results.length, 2);
  assert.equal(res.body.results[0].status, 'warning');
  assert.match(res.body.results[0].code, /#include <stdio\.h>/);
  assert.match(res.body.results[1].code, /#include <iostream>/);
  assert.equal(res.body.results[0].expectedOutput, '0 1 1 2 3 5 8 13 21 34');
});

await test('POST /api/convert honestly refuses arbitrary custom code in Demo Mode', async () => {
  const req = {
    method: 'POST',
    headers: {},
    body: {
      code: 'def custom_magic(x):\n    return x * 42 + 7\nprint(custom_magic(3))',
      sourceLanguage: 'python',
      targetLanguages: ['rust'],
    },
  };
  const res = createMockRes();
  await convertHandler(req, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.ok, false);
  assert.equal(res.body.results[0].status, 'error');
  assert.equal(res.body.results[0].errorCode, 'AI_NOT_CONFIGURED');
  assert.equal(res.body.results[0].code, '');
});

await test('POST /api/convert rejects empty code and unsupported languages', async () => {
  const r1 = createMockRes();
  await convertHandler({ method: 'POST', headers: {}, body: { code: '   ', targetLanguages: ['c'] } }, r1);
  assert.equal(r1.statusCode, 400);

  const r2 = createMockRes();
  await convertHandler({ method: 'POST', headers: {}, body: { code: 'print(1)', targetLanguages: ['brainfuck'] } }, r2);
  assert.equal(r2.statusCode, 400);
});

await test('POST /api/explain returns curated breakdown for examples and rejects arbitrary code in Demo Mode', async () => {
  const pal = EXAMPLE_PROGRAMS.find((e) => e.id === 'palindrome');
  const r1 = createMockRes();
  await explainHandler({ method: 'POST', headers: {}, body: { code: pal.code.javascript, language: 'auto' } }, r1);
  assert.equal(r1.statusCode, 200);
  assert.equal(r1.body.ok, true);
  assert.equal(r1.body.mode, 'demo');
  assert.ok(r1.body.explanation.lineByLine.length >= 4);

  const r2 = createMockRes();
  await explainHandler({ method: 'POST', headers: {}, body: { code: 'const z = 123;\nconsole.log(z * 9);', language: 'javascript' } }, r2);
  assert.equal(r2.statusCode, 422);
  assert.equal(r2.body.ok, false);
  assert.equal(r2.body.errorCode, 'AI_NOT_CONFIGURED');
});

await test('AI JSON extractor, fence stripper, and validators work cleanly', () => {
  const parsed = extractJsonObject('```json\n{"status":"success","detectedLanguage":"python","code":"```cpp\\nint main(){return 0;}\\n```","summary":"Done","warnings":[],"explanations":["Entry added"]}\n```');
  const valid = validateConversionPayload(parsed, 'cpp');
  assert.equal(valid.status, 'success');
  assert.equal(valid.code, 'int main(){return 0;}');
  assert.equal(stripOuterCodeFences('```rs\nfn main() {}\n```'), 'fn main() {}');

  const exp = validateExplanationPayload({
    overview: 'Adds two integers.',
    complexity: { time: 'O(1)', space: 'O(1)' },
    keyConcepts: ['Functions'],
    lineByLine: [{ line: 1, code: 'def add(a, b): return a + b', explanation: 'Defines add function.' }],
  });
  assert.equal(exp.lineByLine.length, 1);
  assert.throws(() => validateConversionPayload({ code: '' }, 'c'));
  assert.throws(() => validateExplanationPayload({}));
});

console.log(`\nALL ${passed} TESTS PASSED.`);
