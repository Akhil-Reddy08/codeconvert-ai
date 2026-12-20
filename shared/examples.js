import { EXAMPLES_PART_A } from './examplesPartA.js';
import { EXAMPLES_PART_B } from './examplesPartB.js';

export const EXAMPLE_PROGRAMS = [...EXAMPLES_PART_A, ...EXAMPLES_PART_B];

export const EXAMPLE_MAP = Object.fromEntries(EXAMPLE_PROGRAMS.map((ex) => [ex.id, ex]));

export const EXAMPLE_CATEGORIES = ['All', ...new Set(EXAMPLE_PROGRAMS.map((ex) => ex.category))];

/**
 * Normalize source code for reliable matching in Local Demo Mode.
 * Strips single-line comments, leading/trailing whitespace, and blank lines.
 */
export function normalizeCodeForMatch(code) {
  if (typeof code !== 'string') return '';
  return code
    .replace(/\r\n/g, '\n')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map((line) => {
      // Remove pure comment lines (# or //) to stay tolerant of edited comments
      const trimmed = line.trim();
      if (!trimmed) return '';
      if (trimmed.startsWith('//')) return '';
      if (trimmed.startsWith('#') && !trimmed.startsWith('#include') && !trimmed.startsWith('#define')) {
        return '';
      }
      return trimmed.replace(/\s+/g, ' ');
    })
    .filter(Boolean)
    .join('\n')
    .trim();
}

const FINGERPRINT_INDEX = new Map();
for (const example of EXAMPLE_PROGRAMS) {
  for (const [langId, snippet] of Object.entries(example.code)) {
    const key = normalizeCodeForMatch(snippet);
    if (key) {
      FINGERPRINT_INDEX.set(key, { exampleId: example.id, sourceLanguage: langId });
    }
  }
}

/**
 * Attempts to match user code against the curated verified Example Library.
 * Returns { example, matchedLanguage } or null if no exact curated match exists.
 */
export function findMatchingExample(code, exampleIdHint = null) {
  if (exampleIdHint && EXAMPLE_MAP[exampleIdHint]) {
    const example = EXAMPLE_MAP[exampleIdHint];
    const normalizedInput = normalizeCodeForMatch(code);
    // Verify the code actually matches the hinted example in some language
    for (const [langId, snippet] of Object.entries(example.code)) {
      if (normalizeCodeForMatch(snippet) === normalizedInput) {
        return { example, matchedLanguage: langId };
      }
    }
  }

  const normalized = normalizeCodeForMatch(code);
  if (!normalized) return null;

  const hit = FINGERPRINT_INDEX.get(normalized);
  if (!hit) return null;
  return {
    example: EXAMPLE_MAP[hit.exampleId],
    matchedLanguage: hit.sourceLanguage,
  };
}

/**
 * Generates deterministic line-by-line descriptions for curated demo examples.
 */
export function buildCuratedLineExplanations(code, languageId) {
  const lines = String(code || '').replace(/\r\n/g, '\n').split('\n');
  return lines
    .map((raw, index) => {
      const trimmed = raw.trim();
      if (!trimmed) return null;

      let explanation = 'Executes a step of the algorithm in sequence.';
      if (/^#include\s*</.test(trimmed)) {
        explanation = 'Imports a standard library header providing I/O, types, or container utilities.';
      } else if (/^<\?php/.test(trimmed)) {
        explanation = 'Opens the PHP script execution block.';
      } else if (/^package\s+/.test(trimmed)) {
        explanation = 'Declares the Go package; `main` produces an executable entry point.';
      } else if (/^(import|using|from\s+\S+\s+import|use\s+std::)/.test(trimmed)) {
        explanation = 'Imports required standard library modules, namespaces, or collections.';
      } else if (/^(def |fn |func |fun |function |public static |static |void |bool |int |unsigned |long )/.test(trimmed) && /\(/.test(trimmed)) {
        explanation = 'Declares a reusable function or program entry point with its parameters and return behavior.';
      } else if (/^if\s+__name__\s*==/.test(trimmed)) {
        explanation = 'Ensures `main()` runs only when this file is executed directly, not when imported.';
      } else if (/^(public\s+)?class\s+/.test(trimmed)) {
        explanation = 'Defines the enclosing class required to host methods and the entry point.';
      } else if (/^(for|while|\w+\.times|\(\d+\.\.\d+\)|foreach)/.test(trimmed)) {
        explanation = 'Iterates across values or index positions to perform the core computation.';
      } else if (/^(if|elif|else|elsif|when|match|switch|case|default)\b/.test(trimmed)) {
        explanation = 'Evaluates a branching condition to choose the matching execution path.';
      } else if (/\breturn\b/.test(trimmed)) {
        explanation = 'Returns the computed result back to the caller (or exits `main` with status code).';
      } else if (/(print|printf|cout|Console\.Write|System\.out|console\.log|fmt\.Print|echo |puts |println)/.test(trimmed)) {
        explanation = 'Formats and writes output to standard output (stdout).';
      } else if (trimmed === '}' || trimmed === 'end' || trimmed === '})') {
        explanation = 'Closes the current lexical block or function scope.';
      } else if (/^(\/\/|\/\*|\*|#)/.test(trimmed)) {
        explanation = 'Documents implementation intent or trade-offs for human readers.';
      } else if (languageId === 'c' && /\b(malloc|free|sizeof)\b/.test(trimmed)) {
        explanation = 'Uses C compile-time sizing or explicit memory utilities.';
      } else if (/(=|:=)/.test(trimmed)) {
        explanation = 'Declares or updates local state used by the algorithm.';
      }

      return {
        line: index + 1,
        code: raw,
        explanation,
      };
    })
    .filter(Boolean);
}
