import { err, ok, type Result } from "./result";

export interface RegexMatch {
  index: number;
  value: string;
  groups: Array<string | undefined>;
  named: Record<string, string | undefined>;
}

export interface RegexRun {
  matches: RegexMatch[];
  output: string;
}

const ALLOWED_FLAGS = new Set(["g", "i", "m", "s", "u", "y", "d"]);

export function runRegex(
  pattern: string,
  flags: string,
  input: string,
  replacement?: string,
): Result<RegexRun> {
  if (pattern === "") return err("Enter a regular expression.");
  const uniqueFlags = Array.from(new Set(flags.split("")));
  const invalid = uniqueFlags.find((flag) => !ALLOWED_FLAGS.has(flag));
  if (invalid) return err(`Unsupported flag "${invalid}".`);
  if (uniqueFlags.includes("u") && uniqueFlags.includes("v")) {
    return err("The u and v flags cannot be used together.");
  }
  const activeFlags = Array.from(new Set([...uniqueFlags, "g"])).join("");
  let matcher: RegExp;
  try {
    matcher = new RegExp(pattern, activeFlags);
  } catch (error) {
    return err(error instanceof Error ? error.message : "Invalid regular expression.");
  }
  const matches: RegexMatch[] = [];
  let match: RegExpExecArray | null;
  let guard = 0;
  while ((match = matcher.exec(input)) !== null) {
    matches.push({
      index: match.index,
      value: match[0],
      groups: match.slice(1),
      named: { ...(match.groups ?? {}) },
    });
    if (match[0] === "") matcher.lastIndex += 1;
    guard += 1;
    if (guard >= 5000) break;
  }
  let output = input;
  if (replacement !== undefined && replacement !== "") {
    try {
      output = input.replace(new RegExp(pattern, activeFlags), replacement);
    } catch {
      output = input;
    }
  }
  return ok({ matches, output });
}

export function highlightSegments(
  input: string,
  matches: RegexMatch[],
): Array<{ text: string; match: boolean }> {
  const segments: Array<{ text: string; match: boolean }> = [];
  let cursor = 0;
  for (const match of matches) {
    if (match.index > cursor) segments.push({ text: input.slice(cursor, match.index), match: false });
    if (match.value !== "") {
      segments.push({ text: match.value, match: true });
      cursor = match.index + match.value.length;
    }
  }
  if (cursor < input.length) segments.push({ text: input.slice(cursor), match: false });
  return segments;
}
