import { getLanguage } from './languages.js';

/**
 * Deterministic heuristic source-language detector.
 * Shared between client UI (instant feedback) and serverless backend.
 */
const RULES = [
  {
    id: 'php',
    patterns: [
      { re: /<\?php\b/i, weight: 12 },
      { re: /\$[a-zA-Z_]\w*\s*=/, weight: 3 },
      { re: /\becho\s+.+;/, weight: 3 },
      { re: /\bPHP_EOL\b/, weight: 5 },
      { re: /\bforeach\s*\(\s*\$\w+\s+as\s+/i, weight: 6 },
      { re: /->\w+\s*\(/, weight: 2 },
    ],
  },
  {
    id: 'rust',
    patterns: [
      { re: /\bfn\s+main\s*\(\s*\)/, weight: 8 },
      { re: /\bprintln!\s*\(/, weight: 8 },
      { re: /\blet\s+mut\s+\w+/, weight: 7 },
      { re: /\bmatch\s+.+\{/, weight: 3 },
      { re: /\bimpl\s+\w+/, weight: 5 },
      { re: /::\w+\s*\(/, weight: 2 },
      { re: /\bVec<|&str\b|->\s*(?:bool|i32|i64|usize|String|Option<|Result<)/, weight: 6 },
      { re: /\buse\s+std::/, weight: 9 },
    ],
  },
  {
    id: 'go',
    patterns: [
      { re: /^\s*package\s+\w+/m, weight: 10 },
      { re: /\bfmt\.(Println|Printf|Sprintf|Print)\b/, weight: 8 },
      { re: /\bfunc\s+main\s*\(\s*\)/, weight: 7 },
      { re: /:=/, weight: 4 },
      { re: /\bfor\s+[\w,\s_]+:=\s*range\b/, weight: 8 },
      { re: /\bimport\s*\(/, weight: 4 },
      { re: /\bfunc\s+\w+\s*\([^)]*\)\s*(?:\([^)]*\)|[a-zA-Z0-9_\[\]*]+)\s*\{/, weight: 4 },
    ],
  },
  {
    id: 'python',
    patterns: [
      { re: /^\s*def\s+\w+\s*\([^)]*\)\s*(?:->[^:]+)?:/m, weight: 8 },
      { re: /if\s+__name__\s*==\s*['"]__main__['"]\s*:/, weight: 10 },
      { re: /\belif\b.+:/, weight: 6 },
      { re: /^\s*from\s+[\w.]+\s+import\s+/m, weight: 7 },
      { re: /^\s*import\s+[\w.]+(?:\s+as\s+\w+)?\s*$/m, weight: 5 },
      { re: /\bprint\s*\(/, weight: 3 },
      { re: /\brange\s*\(/, weight: 3 },
      { re: /:\s*$/m, weight: 1 },
      { re: /\bf"[^"]*\{[^}]+\}|f'[^']*\{[^}]+\}/, weight: 6 },
      { re: /\b(True|False|None)\b/, weight: 3 },
    ],
  },
  {
    id: 'cpp',
    patterns: [
      { re: /#include\s*<(?:iostream|vector|string|algorithm|unordered_map|map|set|cmath|sstream|iomanip)>/, weight: 11 },
      { re: /\bstd::/, weight: 8 },
      { re: /\bcout\s*<<|\bcin\s*>>|\bendl\b/, weight: 8 },
      { re: /\busing\s+namespace\s+std\s*;/, weight: 10 },
      { re: /\bvector<|\bunordered_map<|\bstd::string\b/, weight: 7 },
      { re: /\bnullptr\b/, weight: 4 },
      { re: /\bconst\s+\w+\s*&/, weight: 4 },
    ],
  },
  {
    id: 'c',
    patterns: [
      { re: /#include\s*<(?:stdio|stdlib|string|stdbool|math|ctype|limits)\.h>/, weight: 11 },
      { re: /\bprintf\s*\(|\bscanf\s*\(/, weight: 6 },
      { re: /\bint\s+main\s*\(\s*(?:void|int\s+\w+,\s*char\s*\*)/, weight: 8 },
      { re: /\bmalloc\s*\(|\bfree\s*\(|\bsizeof\s*\(/, weight: 6 },
      { re: /\bconst\s+char\s*\*/, weight: 5 },
      { re: /\bstruct\s+\w+\s*\{/, weight: 3 },
    ],
  },
  {
    id: 'csharp',
    patterns: [
      { re: /\busing\s+System(?:\.\w+)*\s*;/, weight: 11 },
      { re: /\bConsole\.(WriteLine|Write|ReadLine)\s*\(/, weight: 9 },
      { re: /\bnamespace\s+\w+/, weight: 5 },
      { re: /\bstatic\s+(?:void|int|string|bool)\s+Main\s*\(/, weight: 8 },
      { re: /\bvar\s+\w+\s*=\s*new\s+/, weight: 6 },
      { re: /\bDictionary<|\bList<|\b\.Count\b/, weight: 5 },
      { re: /\$"[^"]*\{[^}]+\}/, weight: 4 },
    ],
  },
  {
    id: 'java',
    patterns: [
      { re: /\bpublic\s+static\s+void\s+main\s*\(\s*String\s*\[\s*\]/, weight: 12 },
      { re: /\bSystem\.out\.(println|print|printf)\s*\(/, weight: 9 },
      { re: /\bpublic\s+class\s+\w+/, weight: 6 },
      { re: /\bimport\s+java\./, weight: 9 },
      { re: /\bHashMap<|\bArrayList<|\bList\.of\s*\(/, weight: 6 },
      { re: /\bString\[\]\s+\w+/, weight: 5 },
    ],
  },
  {
    id: 'kotlin',
    patterns: [
      { re: /\bfun\s+main\s*\(/, weight: 9 },
      { re: /\bprintln\s*\(/, weight: 4 },
      { re: /\bfun\s+\w+\s*\([^)]*\)\s*:\s*\w+/, weight: 7 },
      { re: /\b(?:val|var)\s+\w+\s*(?::\s*\w+)?\s*=/, weight: 5 },
      { re: /\b(?:listOf|mutableListOf|mapOf|mutableMapOf)\s*\(/, weight: 8 },
      { re: /\bwhen\s*\(/, weight: 3 },
      { re: /\bdata\s+class\b/, weight: 6 },
    ],
  },
  {
    id: 'swift',
    patterns: [
      { re: /\bfunc\s+\w+\s*\([^)]*\)\s*->\s*[\w\[\]?:]+/, weight: 9 },
      { re: /\bimport\s+(?:Foundation|SwiftUI|UIKit)\b/, weight: 10 },
      { re: /\bprint\s*\(/, weight: 2 },
      { re: /\\\([^)]+\)/, weight: 6 },
      { re: /\bguard\s+let\b|\bif\s+let\b/, weight: 7 },
      { re: /\.\s*enumerated\s*\(\s*\)/, weight: 7 },
      { re: /\blet\s+\w+\s*:\s*(?:Int|String|Double|Bool|\[)/, weight: 5 },
    ],
  },
  {
    id: 'ruby',
    patterns: [
      { re: /^\s*def\s+\w+(?:\([^)]*\))?\s*$/m, weight: 7 },
      { re: /\bputs\s+/, weight: 6 },
      { re: /\beach_with_index\b|\b\.each\s+do\b/, weight: 8 },
      { re: /#\{[^}]+\}/, weight: 6 },
      { re: /^\s*end\s*$/m, weight: 4 },
      { re: /\belsif\b/, weight: 7 },
      { re: /\battr_accessor\b|\brequire\s+['"]/, weight: 6 },
    ],
  },
  {
    id: 'typescript',
    patterns: [
      { re: /\binterface\s+\w+\s*\{/, weight: 8 },
      { re: /\btype\s+\w+\s*=\s*/, weight: 5 },
      { re: /:\s*(?:string|number|boolean|void|any|unknown|never)(?:\[\])?\b/, weight: 7 },
      { re: /\bfunction\s+\w+\s*\([^)]*:\s*(?:string|number|boolean|Array<|\w+\[\])/, weight: 9 },
      { re: /\bconst\s+\w+\s*:\s*(?:string|number|boolean|\w+\[\]|Record<|Map<|Set<)/, weight: 8 },
      { re: /\bas\s+(?:const|string|number|unknown)\b/, weight: 4 },
      { re: /\bconsole\.log\s*\(/, weight: 2 },
    ],
  },
  {
    id: 'javascript',
    patterns: [
      { re: /\bconsole\.(log|error|warn)\s*\(/, weight: 7 },
      { re: /\bfunction\s+\w+\s*\([^)]*\)\s*\{/, weight: 5 },
      { re: /\bconst\s+\w+\s*=\s*(?:\([^)]*\)|[a-zA-Z_]\w*)\s*=>/, weight: 6 },
      { re: /\b(?:let|const|var)\s+\w+\s*=/, weight: 2 },
      { re: /\bmodule\.exports\b|\bexport\s+(?:default|function|const)\b/, weight: 5 },
      { re: /`[^`]*\$\{[^}]+\}[^`]*`/, weight: 5 },
      { re: /===|!==/, weight: 4 },
      { re: /\bnew\s+(?:Map|Set)\s*\(/, weight: 4 },
    ],
  },
];

/**
 * Detect the most likely programming language from raw source code.
 * Returns { languageId, languageName, confidence, scores, ambiguous }.
 */
export function detectLanguage(code) {
  if (typeof code !== 'string' || !code.trim()) {
    return {
      languageId: null,
      languageName: null,
      confidence: 0,
      scores: [],
      ambiguous: true,
    };
  }

  const trimmed = code.trim();
  const scores = [];

  for (const rule of RULES) {
    let score = 0;
    for (const { re, weight } of rule.patterns) {
      if (re.test(trimmed)) score += weight;
    }

    // Disambiguation boosts / penalties
    if (rule.id === 'cpp' && /#include\s*<stdio\.h>/.test(trimmed) && !/\bstd::|\bcout\b|\bvector<|\bnamespace\b/.test(trimmed)) {
      score = Math.max(0, score - 5);
    }
    if (rule.id === 'c' && (/\bstd::|\bcout\s*<<|\busing\s+namespace\s+std/.test(trimmed) || /#include\s*<iostream>/.test(trimmed))) {
      score = Math.max(0, score - 8);
    }
    if (rule.id === 'javascript' && /:\s*(?:string|number|boolean|void)\b|\binterface\s+\w+\s*\{/.test(trimmed)) {
      score = Math.max(0, score - 5);
    }
    if (rule.id === 'typescript' && /\bdef\s+\w+\s*\([^)]*\)\s*:|\bfn\s+\w+\s*\(|\bfunc\s+\w+\s*\(/.test(trimmed)) {
      score = Math.max(0, score - 8);
    }
    if (rule.id === 'python' && /\bend\s*$/m.test(trimmed) && /\bputs\s+/.test(trimmed)) {
      score = Math.max(0, score - 6);
    }

    if (score > 0) {
      scores.push({ id: rule.id, score });
    }
  }

  scores.sort((a, b) => b.score - a.score);

  if (scores.length === 0) {
    return {
      languageId: null,
      languageName: null,
      confidence: 0,
      scores: [],
      ambiguous: true,
    };
  }

  const top = scores[0];
  const second = scores[1] || { score: 0 };
  const gap = top.score - second.score;
  const rawConfidence = Math.min(99, Math.round((top.score / (top.score + 6)) * 80 + (gap / (top.score + 2)) * 24));
  const lang = getLanguage(top.id);

  return {
    languageId: top.id,
    languageName: lang ? lang.name : top.id,
    confidence: Math.max(15, rawConfidence),
    scores: scores.slice(0, 4).map((s) => ({
      id: s.id,
      name: getLanguage(s.id)?.name || s.id,
      score: s.score,
    })),
    ambiguous: top.score < 5 || (second.score > 0 && gap <= 2),
  };
}
