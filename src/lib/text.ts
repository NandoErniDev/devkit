import { err, ok, type Result } from "./result";

const WORD = /[\p{L}\p{N}]+(?:['’\u2011-][\p{L}\p{N}]+)*/gu;

export interface TextStatistics {
  characters: number;
  graphemes: number;
  charactersNoSpaces: number;
  letters: number;
  digits: number;
  punctuation: number;
  whitespace: number;
  words: number;
  uniqueWords: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  nonEmptyLines: number;
  bytes: number;
  longestWord: string;
  averageWordLength: number;
  readingSeconds: number;
}

export function graphemes(value: string): string[] {
  const segmenter = (
    Intl as unknown as { Segmenter?: new (locale?: string) => { segment(input: string): Iterable<{ segment: string }> } }
  ).Segmenter;
  if (segmenter) {
    const instance = new segmenter();
    return Array.from(instance.segment(value), (part) => part.segment);
  }
  return Array.from(value);
}

export function extractWords(value: string): string[] {
  return Array.from(value.matchAll(WORD), (match) => match[0]);
}

export function countSentences(value: string): number {
  const text = value.trim();
  if (!text) return 0;
  return text.split(/(?<=[.!?…])[\s\n]+/).filter((part) => /\S/.test(part)).length || 1;
}

export function countParagraphs(value: string): number {
  const text = value.trim();
  if (!text) return 0;
  return text.split(/\n\s*\n/).filter((part) => /\S/.test(part)).length || 1;
}

export function splitLines(value: string): string[] {
  if (value === "") return [];
  return value.split(/\r\n|\r|\n/);
}

export function countText(value: string): TextStatistics {
  const chars = Array.from(value);
  const words = extractWords(value);
  const lines = splitLines(value);
  const unique = new Set(words.map((word) => word.toLocaleLowerCase()));
  let longestWord = "";
  let letterTotal = 0;
  for (const word of words) {
    letterTotal += word.length;
    if (word.length > longestWord.length) longestWord = word;
  }
  return {
    characters: chars.length,
    graphemes: graphemes(value).length,
    charactersNoSpaces: chars.filter((char) => !/\s/u.test(char)).length,
    letters: chars.filter((char) => /\p{L}/u.test(char)).length,
    digits: chars.filter((char) => /\p{N}/u.test(char)).length,
    punctuation: chars.filter((char) => /\p{P}/u.test(char)).length,
    whitespace: chars.filter((char) => /\s/u.test(char)).length,
    words: words.length,
    uniqueWords: unique.size,
    sentences: countSentences(value),
    paragraphs: countParagraphs(value),
    lines: lines.length,
    nonEmptyLines: lines.filter((line) => line.trim() !== "").length,
    bytes: new TextEncoder().encode(value).length,
    longestWord,
    averageWordLength: words.length ? Math.round((letterTotal / words.length) * 10) / 10 : 0,
    readingSeconds: Math.ceil((words.length / 200) * 60),
  };
}

export function wordFrequency(value: string, limit = 8): Array<{ word: string; count: number }> {
  const counts = new Map<string, number>();
  for (const word of extractWords(value)) {
    const key = word.toLocaleLowerCase();
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return Array.from(counts, ([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word))
    .slice(0, limit);
}

export type CaseMode =
  | "upper"
  | "lower"
  | "title"
  | "sentence"
  | "camel"
  | "pascal"
  | "snake"
  | "kebab"
  | "constant"
  | "dot"
  | "alternating"
  | "inverse";

export const CASE_MODES: Array<{ value: CaseMode; label: string; example: string }> = [
  { value: "upper", label: "UPPER CASE", example: "HELLO WORLD" },
  { value: "lower", label: "lower case", example: "hello world" },
  { value: "title", label: "Title Case", example: "Hello World" },
  { value: "sentence", label: "Sentence case", example: "Hello world" },
  { value: "camel", label: "camelCase", example: "helloWorld" },
  { value: "pascal", label: "PascalCase", example: "HelloWorld" },
  { value: "snake", label: "snake_case", example: "hello_world" },
  { value: "kebab", label: "kebab-case", example: "hello-world" },
  { value: "constant", label: "CONSTANT_CASE", example: "HELLO_WORLD" },
  { value: "dot", label: "dot.case", example: "hello.world" },
  { value: "alternating", label: "aLtErNaTiNg", example: "hElLo WoRlD" },
  { value: "inverse", label: "iNVERSE cASE", example: "hELLO wORLD" },
];

export function splitWords(value: string): string[] {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

function capitalize(word: string): string {
  const lower = word.toLocaleLowerCase();
  return lower.charAt(0).toLocaleUpperCase() + lower.slice(1);
}

export function convertCase(value: string, mode: CaseMode): string {
  const words = splitWords(value);
  switch (mode) {
    case "upper":
      return value.toLocaleUpperCase();
    case "lower":
      return value.toLocaleLowerCase();
    case "title":
      return value.replace(/(^|[\s\-_/([{])(\p{L})/gu, (_match, prefix: string, char: string) =>
        prefix + char.toLocaleUpperCase(),
      );
    case "sentence":
      return value
        .toLocaleLowerCase()
        .replace(/(^\s*\p{L})|([.!?…]\s+\p{L})/gu, (match) => match.toLocaleUpperCase());
    case "camel":
      return words.map((word, index) => (index === 0 ? word.toLocaleLowerCase() : capitalize(word))).join("");
    case "pascal":
      return words.map(capitalize).join("");
    case "snake":
      return words.map((word) => word.toLocaleLowerCase()).join("_");
    case "kebab":
      return words.map((word) => word.toLocaleLowerCase()).join("-");
    case "constant":
      return words.map((word) => word.toLocaleUpperCase()).join("_");
    case "dot":
      return words.map((word) => word.toLocaleLowerCase()).join(".");
    case "alternating": {
      let letterIndex = 0;
      return Array.from(value)
        .map((char) => {
          if (!/\p{L}/u.test(char)) return char;
          const upper = letterIndex % 2 === 0;
          letterIndex += 1;
          return upper ? char.toLocaleUpperCase() : char.toLocaleLowerCase();
        })
        .join("");
    }
    case "inverse":
      return Array.from(value)
        .map((char) => {
          const upper = char.toLocaleUpperCase();
          const lower = char.toLocaleLowerCase();
          return char === upper ? lower : upper;
        })
        .join("");
    default:
      return value;
  }
}

export interface DedupeOptions {
  trim?: boolean;
  ignoreCase?: boolean;
  removeEmpty?: boolean;
}

export interface DedupeResult {
  output: string;
  kept: number;
  removed: number;
  total: number;
}

export function removeDuplicateLines(value: string, options: DedupeOptions = {}): DedupeResult {
  const { trim = false, ignoreCase = false, removeEmpty = false } = options;
  if (value === "") return { output: "", kept: 0, removed: 0, total: 0 };
  const lines = splitLines(value);
  const seen = new Set<string>();
  const kept: string[] = [];
  for (const line of lines) {
    const candidate = trim ? line.trim() : line;
    if (removeEmpty && candidate.trim() === "") continue;
    const key = ignoreCase ? candidate.toLocaleLowerCase() : candidate;
    if (seen.has(key)) continue;
    seen.add(key);
    kept.push(candidate);
  }
  return {
    output: kept.join("\n"),
    kept: kept.length,
    removed: lines.length - kept.length,
    total: lines.length,
  };
}

export type SortMode = "alphabetical" | "natural" | "numeric" | "length";

export interface SortOptions {
  direction?: "asc" | "desc";
  mode?: SortMode;
  caseSensitive?: boolean;
  unique?: boolean;
  removeEmpty?: boolean;
}

export function sortLines(value: string, options: SortOptions = {}): { output: string; count: number } {
  const {
    direction = "asc",
    mode = "alphabetical",
    caseSensitive = false,
    unique = false,
    removeEmpty = false,
  } = options;
  if (value === "") return { output: "", count: 0 };

  let lines = splitLines(value);
  if (removeEmpty) lines = lines.filter((line) => line.trim() !== "");
  if (unique) {
    const seen = new Set<string>();
    lines = lines.filter((line) => {
      const key = caseSensitive ? line : line.toLocaleLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  const collator = new Intl.Collator(undefined, {
    numeric: mode === "natural",
    sensitivity: caseSensitive ? "variant" : "base",
  });

  const compare = (a: string, b: string): number => {
    if (mode === "numeric") {
      const na = Number.parseFloat(a.replace(/[^\d.+-]/g, ""));
      const nb = Number.parseFloat(b.replace(/[^\d.+-]/g, ""));
      const aValid = Number.isFinite(na);
      const bValid = Number.isFinite(nb);
      if (aValid && bValid && na !== nb) return na - nb;
      if (aValid !== bValid) return aValid ? -1 : 1;
    }
    if (mode === "length") {
      const delta = a.length - b.length;
      if (delta !== 0) return delta;
    }
    return collator.compare(a, b);
  };

  lines.sort(compare);
  if (direction === "desc") lines.reverse();
  return { output: lines.join("\n"), count: lines.length };
}

export type ReverseMode = "characters" | "words" | "lines";

export function reverseText(value: string, mode: ReverseMode): string {
  switch (mode) {
    case "characters":
      return graphemes(value).reverse().join("");
    case "words": {
      const tokens = value.split(/(\s+)/);
      const words: string[] = [];
      tokens.forEach((token, index) => {
        if (index % 2 === 0) words.push(token);
      });
      words.reverse();
      let wordIndex = 0;
      return tokens
        .map((token, index) => (index % 2 === 0 ? words[wordIndex++] : token))
        .join("");
    }
    case "lines":
      return splitLines(value).reverse().join("\n");
    default:
      return value;
  }
}

export interface FindReplaceOptions {
  regex?: boolean;
  caseSensitive?: boolean;
  wholeWord?: boolean;
}

export interface FindReplaceResult {
  output: string;
  count: number;
}

export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function findReplace(
  value: string,
  find: string,
  replacement: string,
  options: FindReplaceOptions = {},
): Result<FindReplaceResult> {
  if (find === "") return err("Enter a search term.");
  let pattern = options.regex ? find : escapeRegExp(find);
  if (options.wholeWord) pattern = `(?<![\\p{L}\\p{N}_])(?:${pattern})(?![\\p{L}\\p{N}_])`;
  const flags = `${options.caseSensitive ? "" : "i"}gu`;
  let matcher: RegExp;
  try {
    matcher = new RegExp(pattern, flags);
  } catch (error) {
    return err(error instanceof Error ? error.message : "Invalid regular expression.");
  }
  let count = 0;
  const output = value.replace(matcher, (...args) => {
    count += 1;
    const groups = args[args.length - 1];
    const hasGroups = typeof groups === "object" && groups !== null;
    const captures: Array<string | undefined> = hasGroups
      ? args.slice(0, -3)
      : args.slice(0, args.length - 2);
    return replacement
      .replace(/\$&/g, args[0])
      .replace(/\$(\d)/g, (_m, digit: string) => captures[Number(digit)] ?? "")
      .replace(/\$\$/g, "$");
  });
  return ok({ output, count });
}
