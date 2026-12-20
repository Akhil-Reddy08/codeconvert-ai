/**
 * Master registry of all 13 supported programming languages.
 * Shared between the React frontend and Vercel serverless backend.
 */
export const LANGUAGES = [
  {
    id: 'python',
    name: 'Python',
    shortName: 'PY',
    extension: '.py',
    fileName: 'main.py',
    monacoId: 'python',
    mimeType: 'text/x-python',
    color: '#3776AB',
    accent: '#60A5FA',
    paradigm: 'Multi-paradigm, interpreted',
    typing: 'Dynamic, strong',
    memory: 'Reference counting + GC',
    tagline: 'Readable, expressive scripting, AI & data science',
    entryPoint: 'if __name__ == "__main__":',
    commentPrefix: '#',
    categories: ['scripting', 'data', 'web', 'general'],
    popular: true,
    starterCode: `def greet(name):
    return f"Hello, {name}! Welcome to CODECONVERT AI."

def main():
    languages = ["Python", "C", "C++", "Rust"]
    print(greet("Developer"))
    for idx, lang in enumerate(languages, start=1):
        print(f"{idx}. Ready to convert to {lang}")

if __name__ == "__main__":
    main()
`,
  },
  {
    id: 'c',
    name: 'C',
    shortName: 'C',
    extension: '.c',
    fileName: 'main.c',
    monacoId: 'c',
    mimeType: 'text/x-csrc',
    color: '#5B8DEF',
    accent: '#93C5FD',
    paradigm: 'Procedural, compiled',
    typing: 'Static, weak',
    memory: 'Manual (stack/malloc/free)',
    tagline: 'Low-level systems, kernels & embedded performance',
    entryPoint: 'int main(void)',
    commentPrefix: '//',
    categories: ['systems', 'general'],
    popular: true,
    starterCode: `#include <stdio.h>

int main(void) {
    const char *languages[] = {"Python", "C", "C++", "Rust"};
    int count = 4;

    printf("Hello, Developer! Welcome to CODECONVERT AI.\\n");
    for (int i = 0; i < count; i++) {
        printf("%d. Ready to convert to %s\\n", i + 1, languages[i]);
    }
    return 0;
}
`,
  },
  {
    id: 'cpp',
    name: 'C++',
    shortName: 'C++',
    extension: '.cpp',
    fileName: 'main.cpp',
    monacoId: 'cpp',
    mimeType: 'text/x-c++src',
    color: '#00599C',
    accent: '#38BDF8',
    paradigm: 'Multi-paradigm, compiled',
    typing: 'Static, strong',
    memory: 'Manual / RAII smart pointers',
    tagline: 'High-performance engines, STL & systems software',
    entryPoint: 'int main()',
    commentPrefix: '//',
    categories: ['systems', 'general'],
    popular: true,
    starterCode: `#include <iostream>
#include <string>
#include <vector>

std::string greet(const std::string& name) {
    return "Hello, " + name + "! Welcome to CODECONVERT AI.";
}

int main() {
    std::vector<std::string> languages = {"Python", "C", "C++", "Rust"};
    std::cout << greet("Developer") << std::endl;
    for (std::size_t i = 0; i < languages.size(); ++i) {
        std::cout << (i + 1) << ". Ready to convert to " << languages[i] << std::endl;
    }
    return 0;
}
`,
  },
  {
    id: 'java',
    name: 'Java',
    shortName: 'JV',
    extension: '.java',
    fileName: 'Main.java',
    monacoId: 'java',
    mimeType: 'text/x-java-source',
    color: '#ED8B00',
    accent: '#FBBF24',
    paradigm: 'Object-oriented, JVM bytecode',
    typing: 'Static, strong',
    memory: 'Automatic GC (JVM)',
    tagline: 'Enterprise backends, Android & cross-platform JVM',
    entryPoint: 'public static void main(String[] args)',
    commentPrefix: '//',
    categories: ['enterprise', 'jvm', 'general'],
    popular: true,
    starterCode: `import java.util.List;

public class Main {
    public static String greet(String name) {
        return "Hello, " + name + "! Welcome to CODECONVERT AI.";
    }

    public static void main(String[] args) {
        List<String> languages = List.of("Python", "C", "C++", "Rust");
        System.out.println(greet("Developer"));
        for (int i = 0; i < languages.size(); i++) {
            System.out.println((i + 1) + ". Ready to convert to " + languages.get(i));
        }
    }
}
`,
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    shortName: 'JS',
    extension: '.js',
    fileName: 'main.js',
    monacoId: 'javascript',
    mimeType: 'text/javascript',
    color: '#F7DF1E',
    accent: '#FDE047',
    paradigm: 'Multi-paradigm, event-driven',
    typing: 'Dynamic, weak',
    memory: 'Automatic GC (V8/JSC)',
    tagline: 'Ubiquitous web frontends, Node.js & edge APIs',
    entryPoint: 'main()',
    commentPrefix: '//',
    categories: ['web', 'scripting', 'general'],
    popular: true,
    starterCode: `function greet(name) {
  return \`Hello, \${name}! Welcome to CODECONVERT AI.\`;
}

function main() {
  const languages = ["Python", "C", "C++", "Rust"];
  console.log(greet("Developer"));
  languages.forEach((lang, idx) => {
    console.log(\`\${idx + 1}. Ready to convert to \${lang}\`);
  });
}

main();
`,
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    shortName: 'TS',
    extension: '.ts',
    fileName: 'main.ts',
    monacoId: 'typescript',
    mimeType: 'application/typescript',
    color: '#3178C6',
    accent: '#60A5FA',
    paradigm: 'Multi-paradigm, typed JS',
    typing: 'Static (structural)',
    memory: 'Automatic GC (JS runtime)',
    tagline: 'Type-safe full-stack web apps & scalable APIs',
    entryPoint: 'main()',
    commentPrefix: '//',
    categories: ['web', 'enterprise', 'general'],
    popular: true,
    starterCode: `function greet(name: string): string {
  return \`Hello, \${name}! Welcome to CODECONVERT AI.\`;
}

function main(): void {
  const languages: string[] = ["Python", "C", "C++", "Rust"];
  console.log(greet("Developer"));
  languages.forEach((lang: string, idx: number) => {
    console.log(\`\${idx + 1}. Ready to convert to \${lang}\`);
  });
}

main();
`,
  },
  {
    id: 'csharp',
    name: 'C#',
    shortName: 'C#',
    extension: '.cs',
    fileName: 'Program.cs',
    monacoId: 'csharp',
    mimeType: 'text/x-csharp',
    color: '#9B4F96',
    accent: '#C084FC',
    paradigm: 'Multi-paradigm, .NET CLR',
    typing: 'Static, strong',
    memory: 'Automatic GC (.NET)',
    tagline: 'Cloud services, desktop apps & Unity game dev',
    entryPoint: 'static void Main()',
    commentPrefix: '//',
    categories: ['enterprise', 'general'],
    popular: true,
    starterCode: `using System;
using System.Collections.Generic;

class Program {
    static string Greet(string name) {
        return $"Hello, {name}! Welcome to CODECONVERT AI.";
    }

    static void Main() {
        var languages = new List<string> { "Python", "C", "C++", "Rust" };
        Console.WriteLine(Greet("Developer"));
        for (int i = 0; i < languages.Count; i++) {
            Console.WriteLine($"{i + 1}. Ready to convert to {languages[i]}");
        }
    }
}
`,
  },
  {
    id: 'go',
    name: 'Go',
    shortName: 'GO',
    extension: '.go',
    fileName: 'main.go',
    monacoId: 'go',
    mimeType: 'text/x-go',
    color: '#00ADD8',
    accent: '#22D3EE',
    paradigm: 'Concurrent, compiled',
    typing: 'Static, strong',
    memory: 'Automatic GC (low-latency)',
    tagline: 'Cloud-native microservices, CLIs & concurrency',
    entryPoint: 'func main()',
    commentPrefix: '//',
    categories: ['systems', 'web', 'enterprise'],
    popular: false,
    starterCode: `package main

import "fmt"

func greet(name string) string {
\treturn fmt.Sprintf("Hello, %s! Welcome to CODECONVERT AI.", name)
}

func main() {
\tlanguages := []string{"Python", "C", "C++", "Rust"}
\tfmt.Println(greet("Developer"))
\tfor i, lang := range languages {
\t\tfmt.Printf("%d. Ready to convert to %s\\n", i+1, lang)
\t}
}
`,
  },
  {
    id: 'php',
    name: 'PHP',
    shortName: 'PHP',
    extension: '.php',
    fileName: 'index.php',
    monacoId: 'php',
    mimeType: 'application/x-httpd-php',
    color: '#777BB4',
    accent: '#A78BFA',
    paradigm: 'Multi-paradigm, server-side',
    typing: 'Dynamic / optional static',
    memory: 'Reference counting + GC',
    tagline: 'Web backends, APIs & dynamic server applications',
    entryPoint: '<?php',
    commentPrefix: '//',
    categories: ['web', 'scripting'],
    popular: false,
    starterCode: `<?php

function greet(string $name): string {
    return "Hello, {$name}! Welcome to CODECONVERT AI.";
}

$languages = ["Python", "C", "C++", "Rust"];
echo greet("Developer") . PHP_EOL;
foreach ($languages as $idx => $lang) {
    echo ($idx + 1) . ". Ready to convert to {$lang}" . PHP_EOL;
}
`,
  },
  {
    id: 'ruby',
    name: 'Ruby',
    shortName: 'RB',
    extension: '.rb',
    fileName: 'main.rb',
    monacoId: 'ruby',
    mimeType: 'text/x-ruby',
    color: '#CC342D',
    accent: '#FB7185',
    paradigm: 'Object-oriented, interpreted',
    typing: 'Dynamic, strong',
    memory: 'Automatic GC (MRI)',
    tagline: 'Elegant developer happiness, Rails & automation',
    entryPoint: 'top-level script',
    commentPrefix: '#',
    categories: ['scripting', 'web'],
    popular: false,
    starterCode: `def greet(name)
  "Hello, #{name}! Welcome to CODECONVERT AI."
end

languages = ["Python", "C", "C++", "Rust"]
puts greet("Developer")
languages.each_with_index do |lang, idx|
  puts "#{idx + 1}. Ready to convert to #{lang}"
end
`,
  },
  {
    id: 'kotlin',
    name: 'Kotlin',
    shortName: 'KT',
    extension: '.kt',
    fileName: 'Main.kt',
    monacoId: 'kotlin',
    mimeType: 'text/x-kotlin',
    color: '#7F52FF',
    accent: '#A78BFA',
    paradigm: 'Multi-paradigm, JVM/Native',
    typing: 'Static, null-safe',
    memory: 'Automatic GC (JVM)',
    tagline: 'Modern Android, JVM servers & multiplatform apps',
    entryPoint: 'fun main()',
    commentPrefix: '//',
    categories: ['jvm', 'mobile', 'enterprise'],
    popular: false,
    starterCode: `fun greet(name: String): String {
    return "Hello, $name! Welcome to CODECONVERT AI."
}

fun main() {
    val languages = listOf("Python", "C", "C++", "Rust")
    println(greet("Developer"))
    languages.forEachIndexed { idx, lang ->
        println("\${idx + 1}. Ready to convert to $lang")
    }
}
`,
  },
  {
    id: 'swift',
    name: 'Swift',
    shortName: 'SW',
    extension: '.swift',
    fileName: 'main.swift',
    monacoId: 'swift',
    mimeType: 'text/x-swift',
    color: '#F05138',
    accent: '#FB923C',
    paradigm: 'Protocol-oriented, compiled',
    typing: 'Static, safe',
    memory: 'Automatic Reference Counting (ARC)',
    tagline: 'Fast, expressive iOS, macOS & server software',
    entryPoint: 'top-level / @main',
    commentPrefix: '//',
    categories: ['mobile', 'systems'],
    popular: false,
    starterCode: `func greet(name: String) -> String {
    return "Hello, \\(name)! Welcome to CODECONVERT AI."
}

let languages = ["Python", "C", "C++", "Rust"]
print(greet(name: "Developer"))
for (idx, lang) in languages.enumerated() {
    print("\\(idx + 1). Ready to convert to \\(lang)")
}
`,
  },
  {
    id: 'rust',
    name: 'Rust',
    shortName: 'RS',
    extension: '.rs',
    fileName: 'main.rs',
    monacoId: 'rust',
    mimeType: 'text/x-rustsrc',
    color: '#CE422B',
    accent: '#F97316',
    paradigm: 'Systems, zero-cost abstractions',
    typing: 'Static, strong, borrow-checked',
    memory: 'Ownership & lifetimes (no GC)',
    tagline: 'Memory-safe systems, WebAssembly & blazing speed',
    entryPoint: 'fn main()',
    commentPrefix: '//',
    categories: ['systems', 'general'],
    popular: true,
    starterCode: `fn greet(name: &str) -> String {
    format!("Hello, {}! Welcome to CODECONVERT AI.", name)
}

fn main() {
    let languages = ["Python", "C", "C++", "Rust"];
    println!("{}", greet("Developer"));
    for (idx, lang) in languages.iter().enumerate() {
        println!("{}. Ready to convert to {}", idx + 1, lang);
    }
}
`,
  },
];

export const LANGUAGE_MAP = Object.fromEntries(LANGUAGES.map((lang) => [lang.id, lang]));

export const LANGUAGE_IDS = LANGUAGES.map((lang) => lang.id);

export const DEFAULT_TARGET_LANGUAGES = ['c', 'cpp'];

export function getLanguage(id) {
  return LANGUAGE_MAP[id] || null;
}

export function isSupportedLanguage(id) {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(LANGUAGE_MAP, id);
}

export function getDownloadFilename(langId, baseName = 'converted') {
  const lang = getLanguage(langId);
  if (!lang) return `${baseName}.txt`;
  if (langId === 'java') return 'Main.java';
  if (langId === 'csharp') return 'Program.cs';
  const cleanBase = baseName
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'main';
  return `${cleanBase}${lang.extension}`;
}
