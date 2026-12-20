/**
 * Verified example programs (Part B): FizzBuzz, Binary Search, Palindrome Checker, Two Sum.
 * Every snippet is complete, runnable, and produces identical output across all 13 languages.
 */
export const EXAMPLES_PART_B = [
  {
    id: 'fizzbuzz',
    title: 'FizzBuzz Classic',
    category: 'Basics',
    difficulty: 'Beginner',
    description: 'Prints integers from 1 to 15, replacing multiples of 3 with Fizz, 5 with Buzz, and both with FizzBuzz.',
    expectedOutput: '1 2 Fizz 4 Buzz Fizz 7 8 Fizz Buzz 11 Fizz 13 14 FizzBuzz',
    complexity: { time: 'O(n)', space: 'O(1)' },
    keyConcepts: ['Conditionals', 'Modulo arithmetic', 'Branch ordering', 'Loops'],
    edgeCases: [
      'Always check divisibility by 15 (both 3 and 5) before checking 3 or 5 individually.',
    ],
    code: {
      python: `def fizzbuzz(limit):
    output = []
    for i in range(1, limit + 1):
        if i % 15 == 0:
            output.append("FizzBuzz")
        elif i % 3 == 0:
            output.append("Fizz")
        elif i % 5 == 0:
            output.append("Buzz")
        else:
            output.append(str(i))
    return " ".join(output)

if __name__ == "__main__":
    print(fizzbuzz(15))`,
      c: `#include <stdio.h>

void fizzbuzz(int limit) {
    for (int i = 1; i <= limit; i++) {
        if (i > 1) printf(" ");
        if (i % 15 == 0) {
            printf("FizzBuzz");
        } else if (i % 3 == 0) {
            printf("Fizz");
        } else if (i % 5 == 0) {
            printf("Buzz");
        } else {
            printf("%d", i);
        }
    }
    printf("\\n");
}

int main(void) {
    fizzbuzz(15);
    return 0;
}`,
      cpp: `#include <iostream>

void fizzbuzz(int limit) {
    for (int i = 1; i <= limit; ++i) {
        if (i > 1) std::cout << " ";
        if (i % 15 == 0) {
            std::cout << "FizzBuzz";
        } else if (i % 3 == 0) {
            std::cout << "Fizz";
        } else if (i % 5 == 0) {
            std::cout << "Buzz";
        } else {
            std::cout << i;
        }
    }
    std::cout << std::endl;
}

int main() {
    fizzbuzz(15);
    return 0;
}`,
      java: `import java.util.ArrayList;
import java.util.List;

public class Main {
    public static String fizzBuzz(int limit) {
        List<String> output = new ArrayList<>();
        for (int i = 1; i <= limit; i++) {
            if (i % 15 == 0) output.add("FizzBuzz");
            else if (i % 3 == 0) output.add("Fizz");
            else if (i % 5 == 0) output.add("Buzz");
            else output.add(String.valueOf(i));
        }
        return String.join(" ", output);
    }

    public static void main(String[] args) {
        System.out.println(fizzBuzz(15));
    }
}`,
      javascript: `function fizzBuzz(limit) {
  const output = [];
  for (let i = 1; i <= limit; i++) {
    if (i % 15 === 0) output.push("FizzBuzz");
    else if (i % 3 === 0) output.push("Fizz");
    else if (i % 5 === 0) output.push("Buzz");
    else output.push(String(i));
  }
  return output.join(" ");
}

console.log(fizzBuzz(15));`,
      typescript: `function fizzBuzz(limit: number): string {
  const output: string[] = [];
  for (let i = 1; i <= limit; i++) {
    if (i % 15 === 0) output.push("FizzBuzz");
    else if (i % 3 === 0) output.push("Fizz");
    else if (i % 5 === 0) output.push("Buzz");
    else output.push(String(i));
  }
  return output.join(" ");
}

console.log(fizzBuzz(15));`,
      csharp: `using System;
using System.Collections.Generic;

class Program {
    static string FizzBuzz(int limit) {
        var output = new List<string>();
        for (int i = 1; i <= limit; i++) {
            if (i % 15 == 0) output.Add("FizzBuzz");
            else if (i % 3 == 0) output.Add("Fizz");
            else if (i % 5 == 0) output.Add("Buzz");
            else output.Add(i.ToString());
        }
        return string.Join(" ", output);
    }

    static void Main() {
        Console.WriteLine(FizzBuzz(15));
    }
}`,
      go: `package main

import (
\t"fmt"
\t"strconv"
\t"strings"
)

func fizzBuzz(limit int) string {
\toutput := make([]string, 0, limit)
\tfor i := 1; i <= limit; i++ {
\t\tswitch {
\t\tcase i%15 == 0:
\t\t\toutput = append(output, "FizzBuzz")
\t\tcase i%3 == 0:
\t\t\toutput = append(output, "Fizz")
\t\tcase i%5 == 0:
\t\t\toutput = append(output, "Buzz")
\t\tdefault:
\t\t\toutput = append(output, strconv.Itoa(i))
\t\t}
\t}
\treturn strings.Join(output, " ")
}

func main() {
\tfmt.Println(fizzBuzz(15))
}`,
      php: `<?php

function fizzBuzz(int $limit): string {
    $output = [];
    for ($i = 1; $i <= $limit; $i++) {
        if ($i % 15 === 0) $output[] = "FizzBuzz";
        elseif ($i % 3 === 0) $output[] = "Fizz";
        elseif ($i % 5 === 0) $output[] = "Buzz";
        else $output[] = (string)$i;
    }
    return implode(" ", $output);
}

echo fizzBuzz(15) . PHP_EOL;`,
      ruby: `def fizz_buzz(limit)
  (1..limit).map do |i|
    if i % 15 == 0
      "FizzBuzz"
    elsif i % 3 == 0
      "Fizz"
    elsif i % 5 == 0
      "Buzz"
    else
      i.to_s
    end
  end.join(" ")
end

puts fizz_buzz(15)`,
      kotlin: `fun fizzBuzz(limit: Int): String {
    val output = (1..limit).map { i ->
        when {
            i % 15 == 0 -> "FizzBuzz"
            i % 3 == 0 -> "Fizz"
            i % 5 == 0 -> "Buzz"
            else -> i.toString()
        }
    }
    return output.joinToString(" ")
}

fun main() {
    println(fizzBuzz(15))
}`,
      swift: `func fizzBuzz(_ limit: Int) -> String {
    let output = (1...limit).map { i -> String in
        if i % 15 == 0 { return "FizzBuzz" }
        if i % 3 == 0 { return "Fizz" }
        if i % 5 == 0 { return "Buzz" }
        return String(i)
    }
    return output.joined(separator: " ")
}

print(fizzBuzz(15))`,
      rust: `fn fizz_buzz(limit: i32) -> String {
    let output: Vec<String> = (1..=limit)
        .map(|i| match (i % 3, i % 5) {
            (0, 0) => "FizzBuzz".to_string(),
            (0, _) => "Fizz".to_string(),
            (_, 0) => "Buzz".to_string(),
            _ => i.to_string(),
        })
        .collect();
    output.join(" ")
}

fn main() {
    println!("{}", fizz_buzz(15));
}`,
    },
  },
  {
    id: 'binary-search',
    title: 'Binary Search',
    category: 'Algorithms',
    difficulty: 'Intermediate',
    description: 'Searches a sorted array in logarithmic time using overflow-safe midpoint calculation.',
    expectedOutput: 'Found 23 at index 5',
    complexity: { time: 'O(log n)', space: 'O(1)' },
    keyConcepts: ['Arrays/Slices', 'Two pointers', 'Divide & conquer', 'Overflow-safe midpoint'],
    edgeCases: [
      'Input array must be sorted in ascending order.',
      'Using left + (right - left) / 2 avoids signed integer overflow in C, C++, Java, and C#.',
    ],
    code: {
      python: `def binary_search(nums, target):
    left, right = 0, len(nums) - 1
    while left <= right:
        mid = left + (right - left) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1

def main():
    nums = [2, 5, 8, 12, 16, 23, 38, 56, 72]
    target = 23
    index = binary_search(nums, target)
    print(f"Found {target} at index {index}")

if __name__ == "__main__":
    main()`,
      c: `#include <stdio.h>

int binary_search(const int nums[], int size, int target) {
    int left = 0, right = size - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}

int main(void) {
    int nums[] = {2, 5, 8, 12, 16, 23, 38, 56, 72};
    int size = (int)(sizeof(nums) / sizeof(nums[0]));
    int target = 23;
    int index = binary_search(nums, size, target);
    printf("Found %d at index %d\\n", target, index);
    return 0;
}`,
      cpp: `#include <iostream>
#include <vector>

int binarySearch(const std::vector<int>& nums, int target) {
    int left = 0;
    int right = static_cast<int>(nums.size()) - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return -1;
}

int main() {
    std::vector<int> nums = {2, 5, 8, 12, 16, 23, 38, 56, 72};
    int target = 23;
    int index = binarySearch(nums, target);
    std::cout << "Found " << target << " at index " << index << std::endl;
    return 0;
}`,
      java: `public class Main {
    public static int binarySearch(int[] nums, int target) {
        int left = 0, right = nums.length - 1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) left = mid + 1;
            else right = mid - 1;
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] nums = {2, 5, 8, 12, 16, 23, 38, 56, 72};
        int target = 23;
        int index = binarySearch(nums, target);
        System.out.println("Found " + target + " at index " + index);
    }
}`,
      javascript: `function binarySearch(nums, target) {
  let left = 0;
  let right = nums.length - 1;
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}

const nums = [2, 5, 8, 12, 16, 23, 38, 56, 72];
const target = 23;
const index = binarySearch(nums, target);
console.log(\`Found \${target} at index \${index}\`);`,
      typescript: `function binarySearch(nums: number[], target: number): number {
  let left = 0;
  let right = nums.length - 1;
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}

const nums: number[] = [2, 5, 8, 12, 16, 23, 38, 56, 72];
const target = 23;
const index = binarySearch(nums, target);
console.log(\`Found \${target} at index \${index}\`);`,
      csharp: `using System;

class Program {
    static int BinarySearch(int[] nums, int target) {
        int left = 0, right = nums.Length - 1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (nums[mid] == target) return mid;
            if (nums[mid] < target) left = mid + 1;
            else right = mid - 1;
        }
        return -1;
    }

    static void Main() {
        int[] nums = { 2, 5, 8, 12, 16, 23, 38, 56, 72 };
        int target = 23;
        int index = BinarySearch(nums, target);
        Console.WriteLine($"Found {target} at index {index}");
    }
}`,
      go: `package main

import "fmt"

func binarySearch(nums []int, target int) int {
\tleft, right := 0, len(nums)-1
\tfor left <= right {
\t\tmid := left + (right-left)/2
\t\tif nums[mid] == target {
\t\t\treturn mid
\t\t}
\t\tif nums[mid] < target {
\t\t\tleft = mid + 1
\t\t} else {
\t\t\tright = mid - 1
\t\t}
\t}
\treturn -1
}

func main() {
\tnums := []int{2, 5, 8, 12, 16, 23, 38, 56, 72}
\ttarget := 23
\tindex := binarySearch(nums, target)
\tfmt.Printf("Found %d at index %d\\n", target, index)
}`,
      php: `<?php

function binarySearch(array $nums, int $target): int {
    $left = 0;
    $right = count($nums) - 1;
    while ($left <= $right) {
        $mid = $left + intdiv($right - $left, 2);
        if ($nums[$mid] === $target) return $mid;
        if ($nums[$mid] < $target) $left = $mid + 1;
        else $right = $mid - 1;
    }
    return -1;
}

$nums = [2, 5, 8, 12, 16, 23, 38, 56, 72];
$target = 23;
$index = binarySearch($nums, $target);
echo "Found {$target} at index {$index}" . PHP_EOL;`,
      ruby: `def binary_search(nums, target)
  left = 0
  right = nums.length - 1
  while left <= right
    mid = left + (right - left) / 2
    return mid if nums[mid] == target
    if nums[mid] < target
      left = mid + 1
    else
      right = mid - 1
    end
  end
  -1
end

nums = [2, 5, 8, 12, 16, 23, 38, 56, 72]
target = 23
index = binary_search(nums, target)
puts "Found #{target} at index #{index}"`,
      kotlin: `fun binarySearch(nums: IntArray, target: Int): Int {
    var left = 0
    var right = nums.size - 1
    while (left <= right) {
        val mid = left + (right - left) / 2
        when {
            nums[mid] == target -> return mid
            nums[mid] < target -> left = mid + 1
            else -> right = mid - 1
        }
    }
    return -1
}

fun main() {
    val nums = intArrayOf(2, 5, 8, 12, 16, 23, 38, 56, 72)
    val target = 23
    val index = binarySearch(nums, target)
    println("Found $target at index $index")
}`,
      swift: `func binarySearch(_ nums: [Int], target: Int) -> Int {
    var left = 0
    var right = nums.count - 1
    while left <= right {
        let mid = left + (right - left) / 2
        if nums[mid] == target { return mid }
        if nums[mid] < target { left = mid + 1 }
        else { right = mid - 1 }
    }
    return -1
}

let nums = [2, 5, 8, 12, 16, 23, 38, 56, 72]
let target = 23
let index = binarySearch(nums, target: target)
print("Found \\(target) at index \\(index)")`,
      rust: `fn binary_search(nums: &[i32], target: i32) -> i32 {
    let mut left: i32 = 0;
    let mut right: i32 = nums.len() as i32 - 1;
    while left <= right {
        let mid = left + (right - left) / 2;
        let val = nums[mid as usize];
        if val == target {
            return mid;
        }
        if val < target {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    -1
}

fn main() {
    let nums = [2, 5, 8, 12, 16, 23, 38, 56, 72];
    let target = 23;
    let index = binary_search(&nums, target);
    println!("Found {} at index {}", target, index);
}`,
    },
  },
  {
    id: 'palindrome',
    title: 'Palindrome Checker',
    category: 'Strings',
    difficulty: 'Beginner',
    description: 'Normalizes alphanumeric characters to lowercase and checks whether strings read identically forwards and backwards.',
    expectedOutput: 'racecar -> true\nA man, a plan, a canal: Panama -> true\ncodeconvert -> false',
    complexity: { time: 'O(n)', space: 'O(n) or O(1) two-pointer' },
    keyConcepts: ['String processing', 'Character classification', 'Two pointers', 'Case folding'],
    edgeCases: [
      'Spaces and punctuation are ignored during comparison.',
      'Unicode case folding varies across standard libraries; ASCII alphanumeric checks behave identically everywhere.',
    ],
    code: {
      python: `def is_palindrome(text):
    cleaned = "".join(ch.lower() for ch in text if ch.isalnum())
    return cleaned == cleaned[::-1]

def main():
    samples = ["racecar", "A man, a plan, a canal: Panama", "codeconvert"]
    for s in samples:
        print(f"{s} -> {str(is_palindrome(s)).lower()}")

if __name__ == "__main__":
    main()`,
      c: `#include <stdio.h>
#include <ctype.h>
#include <stdbool.h>
#include <string.h>

bool is_palindrome(const char *text) {
    int left = 0;
    int right = (int)strlen(text) - 1;
    while (left < right) {
        while (left < right && !isalnum((unsigned char)text[left])) left++;
        while (left < right && !isalnum((unsigned char)text[right])) right--;
        if (tolower((unsigned char)text[left]) != tolower((unsigned char)text[right])) {
            return false;
        }
        left++;
        right--;
    }
    return true;
}

int main(void) {
    const char *samples[] = {"racecar", "A man, a plan, a canal: Panama", "codeconvert"};
    for (int i = 0; i < 3; i++) {
        printf("%s -> %s\\n", samples[i], is_palindrome(samples[i]) ? "true" : "false");
    }
    return 0;
}`,
      cpp: `#include <cctype>
#include <iostream>
#include <string>
#include <vector>

bool isPalindrome(const std::string& text) {
    int left = 0;
    int right = static_cast<int>(text.size()) - 1;
    while (left < right) {
        while (left < right && !std::isalnum(static_cast<unsigned char>(text[left]))) ++left;
        while (left < right && !std::isalnum(static_cast<unsigned char>(text[right]))) --right;
        if (std::tolower(static_cast<unsigned char>(text[left])) !=
            std::tolower(static_cast<unsigned char>(text[right]))) {
            return false;
        }
        ++left;
        --right;
    }
    return true;
}

int main() {
    std::vector<std::string> samples = {"racecar", "A man, a plan, a canal: Panama", "codeconvert"};
    for (const auto& s : samples) {
        std::cout << s << " -> " << (isPalindrome(s) ? "true" : "false") << std::endl;
    }
    return 0;
}`,
      java: `public class Main {
    public static boolean isPalindrome(String text) {
        int left = 0, right = text.length() - 1;
        while (left < right) {
            while (left < right && !Character.isLetterOrDigit(text.charAt(left))) left++;
            while (left < right && !Character.isLetterOrDigit(text.charAt(right))) right--;
            if (Character.toLowerCase(text.charAt(left)) != Character.toLowerCase(text.charAt(right))) {
                return false;
            }
            left++;
            right--;
        }
        return true;
    }

    public static void main(String[] args) {
        String[] samples = {"racecar", "A man, a plan, a canal: Panama", "codeconvert"};
        for (String s : samples) {
            System.out.println(s + " -> " + isPalindrome(s));
        }
    }
}`,
      javascript: `function isPalindrome(text) {
  const cleaned = text.toLowerCase().replace(/[^a-z0-9]/g, "");
  return cleaned === cleaned.split("").reverse().join("");
}

const samples = ["racecar", "A man, a plan, a canal: Panama", "codeconvert"];
for (const s of samples) {
  console.log(\`\${s} -> \${isPalindrome(s)}\`);
}`,
      typescript: `function isPalindrome(text: string): boolean {
  const cleaned = text.toLowerCase().replace(/[^a-z0-9]/g, "");
  return cleaned === cleaned.split("").reverse().join("");
}

const samples: string[] = ["racecar", "A man, a plan, a canal: Panama", "codeconvert"];
for (const s of samples) {
  console.log(\`\${s} -> \${isPalindrome(s)}\`);
}`,
      csharp: `using System;

class Program {
    static bool IsPalindrome(string text) {
        int left = 0, right = text.Length - 1;
        while (left < right) {
            while (left < right && !char.IsLetterOrDigit(text[left])) left++;
            while (left < right && !char.IsLetterOrDigit(text[right])) right--;
            if (char.ToLowerInvariant(text[left]) != char.ToLowerInvariant(text[right])) {
                return false;
            }
            left++;
            right--;
        }
        return true;
    }

    static void Main() {
        string[] samples = { "racecar", "A man, a plan, a canal: Panama", "codeconvert" };
        foreach (string s in samples) {
            Console.WriteLine($"{s} -> {IsPalindrome(s).ToString().ToLowerInvariant()}");
        }
    }
}`,
      go: `package main

import (
\t"fmt"
\t"unicode"
)

func isPalindrome(text string) bool {
\tvar cleaned []rune
\tfor _, r := range text {
\t\tif unicode.IsLetter(r) || unicode.IsDigit(r) {
\t\t\tcleaned = append(cleaned, unicode.ToLower(r))
\t\t}
\t}
\tfor i, j := 0, len(cleaned)-1; i < j; i, j = i+1, j-1 {
\t\tif cleaned[i] != cleaned[j] {
\t\t\treturn false
\t\t}
\t}
\treturn true
}

func main() {
\tsamples := []string{"racecar", "A man, a plan, a canal: Panama", "codeconvert"}
\tfor _, s := range samples {
\t\tfmt.Printf("%s -> %t\\n", s, isPalindrome(s))
\t}
}`,
      php: `<?php

function isPalindrome(string $text): bool {
    $cleaned = strtolower(preg_replace('/[^a-zA-Z0-9]/', '', $text));
    return $cleaned === strrev($cleaned);
}

$samples = ["racecar", "A man, a plan, a canal: Panama", "codeconvert"];
foreach ($samples as $s) {
    $result = isPalindrome($s) ? "true" : "false";
    echo "{$s} -> {$result}" . PHP_EOL;
}`,
      ruby: `def palindrome?(text)
  cleaned = text.downcase.gsub(/[^a-z0-9]/, "")
  cleaned == cleaned.reverse
end

samples = ["racecar", "A man, a plan, a canal: Panama", "codeconvert"]
samples.each do |s|
  puts "#{s} -> #{palindrome?(s)}"
end`,
      kotlin: `fun isPalindrome(text: String): Boolean {
    val cleaned = text.filter { it.isLetterOrDigit() }.lowercase()
    return cleaned == cleaned.reversed()
}

fun main() {
    val samples = listOf("racecar", "A man, a plan, a canal: Panama", "codeconvert")
    for (s in samples) {
        println("$s -> \${isPalindrome(s)}")
    }
}`,
      swift: `func isPalindrome(_ text: String) -> Bool {
    let cleaned = text.lowercased().filter { $0.isLetter || $0.isNumber }
    return cleaned == String(cleaned.reversed())
}

let samples = ["racecar", "A man, a plan, a canal: Panama", "codeconvert"]
for s in samples {
    print("\\(s) -> \\(isPalindrome(s))")
}`,
      rust: `fn is_palindrome(text: &str) -> bool {
    let cleaned: Vec<char> = text
        .chars()
        .filter(|c| c.is_alphanumeric())
        .flat_map(|c| c.to_lowercase())
        .collect();
    let rev: Vec<char> = cleaned.iter().copied().rev().collect();
    cleaned == rev
}

fn main() {
    let samples = ["racecar", "A man, a plan, a canal: Panama", "codeconvert"];
    for s in samples {
        println!("{} -> {}", s, is_palindrome(s));
    }
}`,
    },
  },
  {
    id: 'two-sum',
    title: 'Two Sum (Hash Map)',
    category: 'Data Structures',
    difficulty: 'Intermediate',
    description: 'Finds two indices whose values sum to a target in linear time using a hash map (or O(n^2) scan in minimal C).',
    expectedOutput: 'Indices: 0, 1 (values: 2 + 7 = 9)',
    complexity: { time: 'O(n) with hash map', space: 'O(n)' },
    keyConcepts: ['Hash maps / dictionaries', 'Complement lookup', 'Arrays', 'Single-pass algorithms'],
    edgeCases: [
      'C has no built-in hash map in its standard library, so the C version uses a clean O(n^2) pair scan and notes the tradeoff.',
      'Handle missing pairs gracefully by returning an empty result or sentinel (-1, -1).',
    ],
    code: {
      python: `def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return (seen[complement], i)
        seen[num] = i
    return (-1, -1)

def main():
    nums = [2, 7, 11, 15]
    target = 9
    i, j = two_sum(nums, target)
    print(f"Indices: {i}, {j} (values: {nums[i]} + {nums[j]} = {target})")

if __name__ == "__main__":
    main()`,
      c: `#include <stdio.h>

/* Standard C has no built-in hash map; uses nested scan (O(n^2), O(1) space). */
void two_sum(const int nums[], int size, int target, int *out_i, int *out_j) {
    *out_i = -1;
    *out_j = -1;
    for (int i = 0; i < size; i++) {
        for (int j = i + 1; j < size; j++) {
            if (nums[i] + nums[j] == target) {
                *out_i = i;
                *out_j = j;
                return;
            }
        }
    }
}

int main(void) {
    int nums[] = {2, 7, 11, 15};
    int target = 9;
    int i, j;
    two_sum(nums, 4, target, &i, &j);
    printf("Indices: %d, %d (values: %d + %d = %d)\\n", i, j, nums[i], nums[j], target);
    return 0;
}`,
      cpp: `#include <iostream>
#include <unordered_map>
#include <utility>
#include <vector>

std::pair<int, int> twoSum(const std::vector<int>& nums, int target) {
    std::unordered_map<int, int> seen;
    for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
        int complement = target - nums[i];
        auto it = seen.find(complement);
        if (it != seen.end()) {
            return {it->second, i};
        }
        seen[nums[i]] = i;
    }
    return {-1, -1};
}

int main() {
    std::vector<int> nums = {2, 7, 11, 15};
    int target = 9;
    auto [i, j] = twoSum(nums, target);
    std::cout << "Indices: " << i << ", " << j
              << " (values: " << nums[i] << " + " << nums[j] << " = " << target << ")" << std::endl;
    return 0;
}`,
      java: `import java.util.HashMap;
import java.util.Map;

public class Main {
    public static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (seen.containsKey(complement)) {
                return new int[]{seen.get(complement), i};
            }
            seen.put(nums[i], i);
        }
        return new int[]{-1, -1};
    }

    public static void main(String[] args) {
        int[] nums = {2, 7, 11, 15};
        int target = 9;
        int[] res = twoSum(nums, target);
        System.out.println("Indices: " + res[0] + ", " + res[1] +
            " (values: " + nums[res[0]] + " + " + nums[res[1]] + " = " + target + ")");
    }
}`,
      javascript: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seen.has(complement)) {
      return [seen.get(complement), i];
    }
    seen.set(nums[i], i);
  }
  return [-1, -1];
}

const nums = [2, 7, 11, 15];
const target = 9;
const [i, j] = twoSum(nums, target);
console.log(\`Indices: \${i}, \${j} (values: \${nums[i]} + \${nums[j]} = \${target})\`);`,
      typescript: `function twoSum(nums: number[], target: number): [number, number] {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    const match = seen.get(complement);
    if (match !== undefined) {
      return [match, i];
    }
    seen.set(nums[i], i);
  }
  return [-1, -1];
}

const nums: number[] = [2, 7, 11, 15];
const target = 9;
const [i, j] = twoSum(nums, target);
console.log(\`Indices: \${i}, \${j} (values: \${nums[i]} + \${nums[j]} = \${target})\`);`,
      csharp: `using System;
using System.Collections.Generic;

class Program {
    static (int, int) TwoSum(int[] nums, int target) {
        var seen = new Dictionary<int, int>();
        for (int i = 0; i < nums.Length; i++) {
            int complement = target - nums[i];
            if (seen.TryGetValue(complement, out int prev)) {
                return (prev, i);
            }
            seen[nums[i]] = i;
        }
        return (-1, -1);
    }

    static void Main() {
        int[] nums = { 2, 7, 11, 15 };
        int target = 9;
        var (i, j) = TwoSum(nums, target);
        Console.WriteLine($"Indices: {i}, {j} (values: {nums[i]} + {nums[j]} = {target})");
    }
}`,
      go: `package main

import "fmt"

func twoSum(nums []int, target int) (int, int) {
\tseen := make(map[int]int)
\tfor i, num := range nums {
\t\tcomplement := target - num
\t\tif prev, ok := seen[complement]; ok {
\t\t\treturn prev, i
\t\t}
\t\tseen[num] = i
\t}
\treturn -1, -1
}

func main() {
\tnums := []int{2, 7, 11, 15}
\ttarget := 9
\ti, j := twoSum(nums, target)
\tfmt.Printf("Indices: %d, %d (values: %d + %d = %d)\\n", i, j, nums[i], nums[j], target)
}`,
      php: `<?php

function twoSum(array $nums, int $target): array {
    $seen = [];
    foreach ($nums as $i => $num) {
        $complement = $target - $num;
        if (array_key_exists($complement, $seen)) {
            return [$seen[$complement], $i];
        }
        $seen[$num] = $i;
    }
    return [-1, -1];
}

$nums = [2, 7, 11, 15];
$target = 9;
[$i, $j] = twoSum($nums, $target);
echo "Indices: {$i}, {$j} (values: {$nums[$i]} + {$nums[$j]} = {$target})" . PHP_EOL;`,
      ruby: `def two_sum(nums, target)
  seen = {}
  nums.each_with_index do |num, i|
    complement = target - num
    return [seen[complement], i] if seen.key?(complement)
    seen[num] = i
  end
  [-1, -1]
end

nums = [2, 7, 11, 15]
target = 9
i, j = two_sum(nums, target)
puts "Indices: #{i}, #{j} (values: #{nums[i]} + #{nums[j]} = #{target})"`,
      kotlin: `fun twoSum(nums: IntArray, target: Int): Pair<Int, Int> {
    val seen = mutableMapOf<Int, Int>()
    for ((i, num) in nums.withIndex()) {
        val complement = target - num
        val prev = seen[complement]
        if (prev != null) {
            return Pair(prev, i)
        }
        seen[num] = i
    }
    return Pair(-1, -1)
}

fun main() {
    val nums = intArrayOf(2, 7, 11, 15)
    val target = 9
    val (i, j) = twoSum(nums, target)
    println("Indices: $i, $j (values: \${nums[i]} + \${nums[j]} = $target)")
}`,
      swift: `func twoSum(_ nums: [Int], target: Int) -> (Int, Int) {
    var seen: [Int: Int] = [:]
    for (i, num) in nums.enumerated() {
        let complement = target - num
        if let prev = seen[complement] {
            return (prev, i)
        }
        seen[num] = i
    }
    return (-1, -1)
}

let nums = [2, 7, 11, 15]
let target = 9
let (i, j) = twoSum(nums, target: target)
print("Indices: \\(i), \\(j) (values: \\(nums[i]) + \\(nums[j]) = \\(target))")`,
      rust: `use std::collections::HashMap;

fn two_sum(nums: &[i32], target: i32) -> (i32, i32) {
    let mut seen: HashMap<i32, i32> = HashMap::new();
    for (i, &num) in nums.iter().enumerate() {
        let complement = target - num;
        if let Some(&prev) = seen.get(&complement) {
            return (prev, i as i32);
        }
        seen.insert(num, i as i32);
    }
    (-1, -1)
}

fn main() {
    let nums = [2, 7, 11, 15];
    let target = 9;
    let (i, j) = two_sum(&nums, target);
    println!(
        "Indices: {}, {} (values: {} + {} = {})",
        i, j, nums[i as usize], nums[j as usize], target
    );
}`,
    },
  },
];
