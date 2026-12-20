/**
 * Verified example programs (Part A): Hello World, Fibonacci, Prime Checker, Factorial.
 * Every snippet is complete, runnable, and produces identical output across all 13 languages.
 */
export const EXAMPLES_PART_A = [
  {
    id: 'hello-world',
    title: 'Hello World & Greeting',
    category: 'Basics',
    difficulty: 'Beginner',
    description: 'Defines a greeting function, formats a personalized message, and prints it from the program entry point.',
    expectedOutput: 'Hello, Developer! Welcome to CODECONVERT AI.\n2 + 3 = 5',
    complexity: { time: 'O(1)', space: 'O(1)' },
    keyConcepts: ['Functions', 'String interpolation', 'Arithmetic', 'Standard output', 'Entry point'],
    edgeCases: [
      'Empty string names still render cleanly with a greeting prefix.',
      'In C, manual buffer sizing or printf avoids dynamic heap allocation.',
    ],
    code: {
      python: `def greet(name):
    return f"Hello, {name}! Welcome to CODECONVERT AI."

def main():
    a = 2
    b = 3
    print(greet("Developer"))
    print(f"{a} + {b} = {a + b}")

if __name__ == "__main__":
    main()`,
      c: `#include <stdio.h>

void greet(const char *name) {
    printf("Hello, %s! Welcome to CODECONVERT AI.\\n", name);
}

int main(void) {
    int a = 2;
    int b = 3;
    greet("Developer");
    printf("%d + %d = %d\\n", a, b, a + b);
    return 0;
}`,
      cpp: `#include <iostream>
#include <string>

std::string greet(const std::string& name) {
    return "Hello, " + name + "! Welcome to CODECONVERT AI.";
}

int main() {
    int a = 2;
    int b = 3;
    std::cout << greet("Developer") << std::endl;
    std::cout << a << " + " << b << " = " << (a + b) << std::endl;
    return 0;
}`,
      java: `public class Main {
    public static String greet(String name) {
        return "Hello, " + name + "! Welcome to CODECONVERT AI.";
    }

    public static void main(String[] args) {
        int a = 2;
        int b = 3;
        System.out.println(greet("Developer"));
        System.out.println(a + " + " + b + " = " + (a + b));
    }
}`,
      javascript: `function greet(name) {
  return \`Hello, \${name}! Welcome to CODECONVERT AI.\`;
}

function main() {
  const a = 2;
  const b = 3;
  console.log(greet("Developer"));
  console.log(\`\${a} + \${b} = \${a + b}\`);
}

main();`,
      typescript: `function greet(name: string): string {
  return \`Hello, \${name}! Welcome to CODECONVERT AI.\`;
}

function main(): void {
  const a: number = 2;
  const b: number = 3;
  console.log(greet("Developer"));
  console.log(\`\${a} + \${b} = \${a + b}\`);
}

main();`,
      csharp: `using System;

class Program {
    static string Greet(string name) {
        return $"Hello, {name}! Welcome to CODECONVERT AI.";
    }

    static void Main() {
        int a = 2;
        int b = 3;
        Console.WriteLine(Greet("Developer"));
        Console.WriteLine($"{a} + {b} = {a + b}");
    }
}`,
      go: `package main

import "fmt"

func greet(name string) string {
\treturn fmt.Sprintf("Hello, %s! Welcome to CODECONVERT AI.", name)
}

func main() {
\ta := 2
\tb := 3
\tfmt.Println(greet("Developer"))
\tfmt.Printf("%d + %d = %d\\n", a, b, a+b)
}`,
      php: `<?php

function greet(string $name): string {
    return "Hello, {$name}! Welcome to CODECONVERT AI.";
}

$a = 2;
$b = 3;
echo greet("Developer") . PHP_EOL;
echo "{$a} + {$b} = " . ($a + $b) . PHP_EOL;`,
      ruby: `def greet(name)
  "Hello, #{name}! Welcome to CODECONVERT AI."
end

a = 2
b = 3
puts greet("Developer")
puts "#{a} + #{b} = #{a + b}"`,
      kotlin: `fun greet(name: String): String {
    return "Hello, $name! Welcome to CODECONVERT AI."
}

fun main() {
    val a = 2
    val b = 3
    println(greet("Developer"))
    println("$a + $b = \${a + b}")
}`,
      swift: `func greet(name: String) -> String {
    return "Hello, \\(name)! Welcome to CODECONVERT AI."
}

let a = 2
let b = 3
print(greet(name: "Developer"))
print("\\(a) + \\(b) = \\(a + b)")`,
      rust: `fn greet(name: &str) -> String {
    format!("Hello, {}! Welcome to CODECONVERT AI.", name)
}

fn main() {
    let a = 2;
    let b = 3;
    println!("{}", greet("Developer"));
    println!("{} + {} = {}", a, b, a + b);
}`,
    },
  },
  {
    id: 'fibonacci',
    title: 'Fibonacci Sequence',
    category: 'Algorithms',
    difficulty: 'Beginner',
    description: 'Generates the first 10 Fibonacci numbers iteratively using constant memory and prints the sequence on one line.',
    expectedOutput: '0 1 1 2 3 5 8 13 21 34',
    complexity: { time: 'O(n)', space: 'O(1)' },
    keyConcepts: ['For loops', 'Variable swapping', 'Iterative DP', 'Formatted output'],
    edgeCases: [
      'For n <= 0, no numbers should be printed.',
      'In statically typed 32-bit integer languages, values overflow past the 46th term — use 64-bit integers or BigInt for larger n.',
    ],
    code: {
      python: `def fibonacci(n):
    a, b = 0, 1
    result = []
    for _ in range(n):
        result.append(str(a))
        a, b = b, a + b
    return " ".join(result)

if __name__ == "__main__":
    print(fibonacci(10))`,
      c: `#include <stdio.h>

void fibonacci(int n) {
    long long a = 0, b = 1;
    for (int i = 0; i < n; i++) {
        if (i > 0) {
            printf(" ");
        }
        printf("%lld", a);
        long long next = a + b;
        a = b;
        b = next;
    }
    printf("\\n");
}

int main(void) {
    fibonacci(10);
    return 0;
}`,
      cpp: `#include <iostream>

void fibonacci(int n) {
    long long a = 0, b = 1;
    for (int i = 0; i < n; ++i) {
        if (i > 0) {
            std::cout << " ";
        }
        std::cout << a;
        long long next = a + b;
        a = b;
        b = next;
    }
    std::cout << std::endl;
}

int main() {
    fibonacci(10);
    return 0;
}`,
      java: `public class Main {
    public static void fibonacci(int n) {
        long a = 0, b = 1;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if (i > 0) sb.append(" ");
            sb.append(a);
            long next = a + b;
            a = b;
            b = next;
        }
        System.out.println(sb.toString());
    }

    public static void main(String[] args) {
        fibonacci(10);
    }
}`,
      javascript: `function fibonacci(n) {
  let a = 0, b = 1;
  const result = [];
  for (let i = 0; i < n; i++) {
    result.push(a);
    const next = a + b;
    a = b;
    b = next;
  }
  return result.join(" ");
}

console.log(fibonacci(10));`,
      typescript: `function fibonacci(n: number): string {
  let a: number = 0;
  let b: number = 1;
  const result: number[] = [];
  for (let i = 0; i < n; i++) {
    result.push(a);
    const next = a + b;
    a = b;
    b = next;
  }
  return result.join(" ");
}

console.log(fibonacci(10));`,
      csharp: `using System;
using System.Collections.Generic;

class Program {
    static string Fibonacci(int n) {
        long a = 0, b = 1;
        var result = new List<long>();
        for (int i = 0; i < n; i++) {
            result.Add(a);
            long next = a + b;
            a = b;
            b = next;
        }
        return string.Join(" ", result);
    }

    static void Main() {
        Console.WriteLine(Fibonacci(10));
    }
}`,
      go: `package main

import (
\t"fmt"
\t"strconv"
\t"strings"
)

func fibonacci(n int) string {
\ta, b := int64(0), int64(1)
\tresult := make([]string, 0, n)
\tfor i := 0; i < n; i++ {
\t\tresult = append(result, strconv.FormatInt(a, 10))
\t\ta, b = b, a+b
\t}
\treturn strings.Join(result, " ")
}

func main() {
\tfmt.Println(fibonacci(10))
}`,
      php: `<?php

function fibonacci(int $n): string {
    $a = 0;
    $b = 1;
    $result = [];
    for ($i = 0; $i < $n; $i++) {
        $result[] = (string)$a;
        $next = $a + $b;
        $a = $b;
        $b = $next;
    }
    return implode(" ", $result);
}

echo fibonacci(10) . PHP_EOL;`,
      ruby: `def fibonacci(n)
  a, b = 0, 1
  result = []
  n.times do
    result << a
    a, b = b, a + b
  end
  result.join(" ")
end

puts fibonacci(10)`,
      kotlin: `fun fibonacci(n: Int): String {
    var a = 0L
    var b = 1L
    val result = mutableListOf<Long>()
    for (i in 0 until n) {
        result.add(a)
        val next = a + b
        a = b
        b = next
    }
    return result.joinToString(" ")
}

fun main() {
    println(fibonacci(10))
}`,
      swift: `func fibonacci(_ n: Int) -> String {
    var a = 0
    var b = 1
    var result: [String] = []
    for _ in 0..<n {
        result.append(String(a))
        let next = a + b
        a = b
        b = next
    }
    return result.joined(separator: " ")
}

print(fibonacci(10))`,
      rust: `fn fibonacci(n: usize) -> String {
    let mut a: i64 = 0;
    let mut b: i64 = 1;
    let mut result: Vec<String> = Vec::with_capacity(n);
    for _ in 0..n {
        result.push(a.to_string());
        let next = a + b;
        a = b;
        b = next;
    }
    result.join(" ")
}

fn main() {
    println!("{}", fibonacci(10));
}`,
    },
  },
  {
    id: 'prime-checker',
    title: 'Prime Number Checker',
    category: 'Math',
    difficulty: 'Beginner',
    description: 'Checks whether integers are prime using trial division up to the square root, skipping even divisors.',
    expectedOutput: 'Prime numbers from 1 to 30: 2 3 5 7 11 13 17 19 23 29',
    complexity: { time: 'O(n sqrt(n))', space: 'O(1)' },
    keyConcepts: ['Booleans', 'While/for loops', 'Modulo operator', 'Early returns', 'Optimization'],
    edgeCases: [
      'Numbers <= 1 are neither prime nor composite.',
      '2 is the only even prime number and must be handled before skipping multiples of 2.',
    ],
    code: {
      python: `def is_prime(n):
    if n <= 1:
        return False
    if n <= 3:
        return True
    if n % 2 == 0:
        return False
    d = 3
    while d * d <= n:
        if n % d == 0:
            return False
        d += 2
    return True

def main():
    primes = [str(x) for x in range(1, 31) if is_prime(x)]
    print("Prime numbers from 1 to 30: " + " ".join(primes))

if __name__ == "__main__":
    main()`,
      c: `#include <stdio.h>
#include <stdbool.h>

bool is_prime(int n) {
    if (n <= 1) return false;
    if (n <= 3) return true;
    if (n % 2 == 0) return false;
    for (int d = 3; d * d <= n; d += 2) {
        if (n % d == 0) return false;
    }
    return true;
}

int main(void) {
    printf("Prime numbers from 1 to 30:");
    for (int x = 1; x <= 30; x++) {
        if (is_prime(x)) {
            printf(" %d", x);
        }
    }
    printf("\\n");
    return 0;
}`,
      cpp: `#include <iostream>

bool isPrime(int n) {
    if (n <= 1) return false;
    if (n <= 3) return true;
    if (n % 2 == 0) return false;
    for (int d = 3; d * d <= n; d += 2) {
        if (n % d == 0) return false;
    }
    return true;
}

int main() {
    std::cout << "Prime numbers from 1 to 30:";
    for (int x = 1; x <= 30; ++x) {
        if (isPrime(x)) {
            std::cout << " " << x;
        }
    }
    std::cout << std::endl;
    return 0;
}`,
      java: `import java.util.ArrayList;
import java.util.List;

public class Main {
    public static boolean isPrime(int n) {
        if (n <= 1) return false;
        if (n <= 3) return true;
        if (n % 2 == 0) return false;
        for (int d = 3; d * d <= n; d += 2) {
            if (n % d == 0) return false;
        }
        return true;
    }

    public static void main(String[] args) {
        List<String> primes = new ArrayList<>();
        for (int x = 1; x <= 30; x++) {
            if (isPrime(x)) primes.add(String.valueOf(x));
        }
        System.out.println("Prime numbers from 1 to 30: " + String.join(" ", primes));
    }
}`,
      javascript: `function isPrime(n) {
  if (n <= 1) return false;
  if (n <= 3) return true;
  if (n % 2 === 0) return false;
  for (let d = 3; d * d <= n; d += 2) {
    if (n % d === 0) return false;
  }
  return true;
}

const primes = [];
for (let x = 1; x <= 30; x++) {
  if (isPrime(x)) primes.push(x);
}
console.log("Prime numbers from 1 to 30: " + primes.join(" "));`,
      typescript: `function isPrime(n: number): boolean {
  if (n <= 1) return false;
  if (n <= 3) return true;
  if (n % 2 === 0) return false;
  for (let d = 3; d * d <= n; d += 2) {
    if (n % d === 0) return false;
  }
  return true;
}

const primes: number[] = [];
for (let x = 1; x <= 30; x++) {
  if (isPrime(x)) primes.push(x);
}
console.log("Prime numbers from 1 to 30: " + primes.join(" "));`,
      csharp: `using System;
using System.Collections.Generic;

class Program {
    static bool IsPrime(int n) {
        if (n <= 1) return false;
        if (n <= 3) return true;
        if (n % 2 == 0) return false;
        for (int d = 3; d * d <= n; d += 2) {
            if (n % d == 0) return false;
        }
        return true;
    }

    static void Main() {
        var primes = new List<int>();
        for (int x = 1; x <= 30; x++) {
            if (IsPrime(x)) primes.Add(x);
        }
        Console.WriteLine("Prime numbers from 1 to 30: " + string.Join(" ", primes));
    }
}`,
      go: `package main

import (
\t"fmt"
\t"strconv"
\t"strings"
)

func isPrime(n int) bool {
\tif n <= 1 {
\t\treturn false
\t}
\tif n <= 3 {
\t\treturn true
\t}
\tif n%2 == 0 {
\t\treturn false
\t}
\tfor d := 3; d*d <= n; d += 2 {
\t\tif n%d == 0 {
\t\t\treturn false
\t\t}
\t}
\treturn true
}

func main() {
\tvar primes []string
\tfor x := 1; x <= 30; x++ {
\t\tif isPrime(x) {
\t\t\tprimes = append(primes, strconv.Itoa(x))
\t\t}
\t}
\tfmt.Println("Prime numbers from 1 to 30: " + strings.Join(primes, " "))
}`,
      php: `<?php

function isPrime(int $n): bool {
    if ($n <= 1) return false;
    if ($n <= 3) return true;
    if ($n % 2 === 0) return false;
    for ($d = 3; $d * $d <= $n; $d += 2) {
        if ($n % $d === 0) return false;
    }
    return true;
}

$primes = [];
for ($x = 1; $x <= 30; $x++) {
    if (isPrime($x)) {
        $primes[] = (string)$x;
    }
}
echo "Prime numbers from 1 to 30: " . implode(" ", $primes) . PHP_EOL;`,
      ruby: `def prime?(n)
  return false if n <= 1
  return true if n <= 3
  return false if n.even?

  d = 3
  while d * d <= n
    return false if n % d == 0
    d += 2
  end
  true
end

primes = (1..30).select { |x| prime?(x) }
puts "Prime numbers from 1 to 30: #{primes.join(' ')}"`,
      kotlin: `fun isPrime(n: Int): Boolean {
    if (n <= 1) return false
    if (n <= 3) return true
    if (n % 2 == 0) return false
    var d = 3
    while (d * d <= n) {
        if (n % d == 0) return false
        d += 2
    }
    return true
}

fun main() {
    val primes = (1..30).filter { isPrime(it) }
    println("Prime numbers from 1 to 30: \${primes.joinToString(" ")}")
}`,
      swift: `func isPrime(_ n: Int) -> Bool {
    if n <= 1 { return false }
    if n <= 3 { return true }
    if n % 2 == 0 { return false }
    var d = 3
    while d * d <= n {
        if n % d == 0 { return false }
        d += 2
    }
    return true
}

let primes = (1...30).filter { isPrime($0) }.map(String.init)
print("Prime numbers from 1 to 30: \\(primes.joined(separator: " "))")`,
      rust: `fn is_prime(n: i32) -> bool {
    if n <= 1 {
        return false;
    }
    if n <= 3 {
        return true;
    }
    if n % 2 == 0 {
        return false;
    }
    let mut d = 3;
    while d * d <= n {
        if n % d == 0 {
            return false;
        }
        d += 2;
    }
    true
}

fn main() {
    let primes: Vec<String> = (1..=30)
        .filter(|&x| is_prime(x))
        .map(|x| x.to_string())
        .collect();
    println!("Prime numbers from 1 to 30: {}", primes.join(" "));
}`,
    },
  },
  {
    id: 'factorial',
    title: 'Recursive Factorial',
    category: 'Recursion',
    difficulty: 'Beginner',
    description: 'Computes n! using recursion with an explicit base case for 0 and 1, printing factorials from 0 to 10.',
    expectedOutput: '0! = 1\n1! = 1\n5! = 120\n10! = 3628800',
    complexity: { time: 'O(n)', space: 'O(n) call stack' },
    keyConcepts: ['Recursion', 'Base cases', '64-bit integers', 'Loops'],
    edgeCases: [
      'Negative inputs are undefined for standard factorial; production code should guard or throw.',
      '64-bit signed integers overflow at 21! — use arbitrary precision types for larger inputs.',
    ],
    code: {
      python: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

def main():
    for num in [0, 1, 5, 10]:
        print(f"{num}! = {factorial(num)}")

if __name__ == "__main__":
    main()`,
      c: `#include <stdio.h>

unsigned long long factorial(int n) {
    if (n <= 1) return 1;
    return (unsigned long long)n * factorial(n - 1);
}

int main(void) {
    int values[] = {0, 1, 5, 10};
    for (int i = 0; i < 4; i++) {
        int num = values[i];
        printf("%d! = %llu\\n", num, factorial(num));
    }
    return 0;
}`,
      cpp: `#include <iostream>
#include <vector>

unsigned long long factorial(int n) {
    if (n <= 1) return 1;
    return static_cast<unsigned long long>(n) * factorial(n - 1);
}

int main() {
    std::vector<int> values = {0, 1, 5, 10};
    for (int num : values) {
        std::cout << num << "! = " << factorial(num) << std::endl;
    }
    return 0;
}`,
      java: `public class Main {
    public static long factorial(int n) {
        if (n <= 1) return 1L;
        return n * factorial(n - 1);
    }

    public static void main(String[] args) {
        int[] values = {0, 1, 5, 10};
        for (int num : values) {
            System.out.println(num + "! = " + factorial(num));
        }
    }
}`,
      javascript: `function factorial(n) {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}

for (const num of [0, 1, 5, 10]) {
  console.log(\`\${num}! = \${factorial(num)}\`);
}`,
      typescript: `function factorial(n: number): number {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}

for (const num of [0, 1, 5, 10]) {
  console.log(\`\${num}! = \${factorial(num)}\`);
}`,
      csharp: `using System;

class Program {
    static ulong Factorial(int n) {
        if (n <= 1) return 1UL;
        return (ulong)n * Factorial(n - 1);
    }

    static void Main() {
        int[] values = { 0, 1, 5, 10 };
        foreach (int num in values) {
            Console.WriteLine($"{num}! = {Factorial(num)}");
        }
    }
}`,
      go: `package main

import "fmt"

func factorial(n int) uint64 {
\tif n <= 1 {
\t\treturn 1
\t}
\treturn uint64(n) * factorial(n-1)
}

func main() {
\tvalues := []int{0, 1, 5, 10}
\tfor _, num := range values {
\t\tfmt.Printf("%d! = %d\\n", num, factorial(num))
\t}
}`,
      php: `<?php

function factorial(int $n): int {
    if ($n <= 1) return 1;
    return $n * factorial($n - 1);
}

foreach ([0, 1, 5, 10] as $num) {
    echo "{$num}! = " . factorial($num) . PHP_EOL;
}`,
      ruby: `def factorial(n)
  return 1 if n <= 1
  n * factorial(n - 1)
end

[0, 1, 5, 10].each do |num|
  puts "#{num}! = #{factorial(num)}"
end`,
      kotlin: `fun factorial(n: Int): Long {
    if (n <= 1) return 1L
    return n * factorial(n - 1)
}

fun main() {
    for (num in listOf(0, 1, 5, 10)) {
        println("$num! = \${factorial(num)}")
    }
}`,
      swift: `func factorial(_ n: Int) -> Int {
    if n <= 1 { return 1 }
    return n * factorial(n - 1)
}

for num in [0, 1, 5, 10] {
    print("\\(num)! = \\(factorial(num))")
}`,
      rust: `fn factorial(n: u64) -> u64 {
    if n <= 1 {
        return 1;
    }
    n * factorial(n - 1)
}

fn main() {
    for num in [0, 1, 5, 10] {
        println!("{}! = {}", num, factorial(num));
    }
}`,
    },
  },
];
