import type { ComponentType } from "react";

import CharacterCounter from "./tools/text/CharacterCounter";
import WordCounter from "./tools/text/WordCounter";
import LineCounter from "./tools/text/LineCounter";
import CaseConverter from "./tools/text/CaseConverter";
import RemoveDuplicates from "./tools/text/RemoveDuplicates";
import SortLines from "./tools/text/SortLines";
import ReverseText from "./tools/text/ReverseText";
import FindReplace from "./tools/text/FindReplace";

import Base64 from "./tools/encoding/Base64";
import UrlEncoder from "./tools/encoding/UrlEncoder";
import HtmlEntities from "./tools/encoding/HtmlEntities";
import HexConverter from "./tools/encoding/HexConverter";
import UnicodeInspector from "./tools/encoding/UnicodeInspector";

import UuidGenerator from "./tools/data/UuidGenerator";
import JsonFormatter from "./tools/data/JsonFormatter";
import JsonValidator from "./tools/data/JsonValidator";
import JsonMinifier from "./tools/data/JsonMinifier";
import JsonToTypeScript from "./tools/data/JsonToTypeScript";
import YamlFormatter from "./tools/data/YamlFormatter";

import UnixTimestamp from "./tools/development/UnixTimestamp";
import DateConverter from "./tools/development/DateConverter";
import CronExplainer from "./tools/development/CronExplainer";
import RegexTester from "./tools/development/RegexTester";
import LoremIpsum from "./tools/development/LoremIpsum";
import SqlFormatter from "./tools/development/SqlFormatter";
import HtmlFormatter from "./tools/development/HtmlFormatter";
import CssFormatter from "./tools/development/CssFormatter";

import UrlParser from "./tools/network/UrlParser";
import QueryParams from "./tools/network/QueryParams";
import HttpStatus from "./tools/network/HttpStatus";
import MimeTypes from "./tools/network/MimeTypes";
import HttpHeaders from "./tools/network/HttpHeaders";

export type CategoryId = "text" | "encoding" | "data" | "development" | "network";

export interface Category {
  id: CategoryId;
  name: string;
}

export const categories: Category[] = [
  { id: "text", name: "Text" },
  { id: "encoding", name: "Encoding" },
  { id: "data", name: "Data" },
  { id: "development", name: "Development" },
  { id: "network", name: "Network & web" },
];

export interface ToolDefinition {
  id: string;
  name: string;
  category: CategoryId;
  description: string;
  keywords: string[];
  component: ComponentType;
}

export const tools: ToolDefinition[] = [
  {
    id: "character-counter",
    name: "Character counter",
    category: "text",
    description: "Count characters, letters, digits and UTF-8 bytes.",
    keywords: ["characters", "count", "length", "bytes", "unicode", "glyphs"],
    component: CharacterCounter,
  },
  {
    id: "word-counter",
    name: "Word counter",
    category: "text",
    description: "Count words, sentences and the most frequent terms.",
    keywords: ["words", "count", "sentences", "reading time", "frequency"],
    component: WordCounter,
  },
  {
    id: "line-counter",
    name: "Line counter",
    category: "text",
    description: "Count lines, empty lines and view numbered output.",
    keywords: ["lines", "count", "numbered", "crlf"],
    component: LineCounter,
  },
  {
    id: "case-converter",
    name: "Case converter",
    category: "text",
    description: "Switch between upper, lower, title, camel, snake, kebab and more.",
    keywords: ["uppercase", "lowercase", "camelcase", "snake case", "kebab", "title", "sentence"],
    component: CaseConverter,
  },
  {
    id: "remove-duplicates",
    name: "Remove duplicate lines",
    category: "text",
    description: "Keep the first occurrence of every line.",
    keywords: ["duplicates", "unique", "dedupe", "lines"],
    component: RemoveDuplicates,
  },
  {
    id: "sort-lines",
    name: "Sort lines",
    category: "text",
    description: "Sort alphabetically, naturally, numerically or by length.",
    keywords: ["sort", "order", "alphabetical", "natural", "numeric", "lines"],
    component: SortLines,
  },
  {
    id: "reverse-text",
    name: "Reverse text",
    category: "text",
    description: "Reverse characters, word order or line order.",
    keywords: ["reverse", "backwards", "mirror", "words", "lines"],
    component: ReverseText,
  },
  {
    id: "find-replace",
    name: "Find and replace",
    category: "text",
    description: "Replace literal text or regular expressions with capture groups.",
    keywords: ["find", "replace", "regex", "substitute", "search"],
    component: FindReplace,
  },
  {
    id: "base64",
    name: "Base64 encoder & decoder",
    category: "encoding",
    description: "Encode text to Base64 and decode it back safely.",
    keywords: ["base64", "b64", "encode", "decode", "base64url"],
    component: Base64,
  },
  {
    id: "url-encoder",
    name: "URL encoder & decoder",
    category: "encoding",
    description: "Percent-encode components or entire URIs.",
    keywords: ["url", "uri", "percent", "encode", "decode", "query"],
    component: UrlEncoder,
  },
  {
    id: "html-entities",
    name: "HTML entity encoder",
    category: "encoding",
    description: "Escape and unescape HTML entities and numeric references.",
    keywords: ["html", "entities", "escape", "amp", "lt", "gt", "encode"],
    component: HtmlEntities,
  },
  {
    id: "hex-converter",
    name: "Hexadecimal converter",
    category: "encoding",
    description: "Convert text to hex bytes and hex bytes back to text.",
    keywords: ["hex", "hexadecimal", "bytes", "utf-8", "encode", "decode"],
    component: HexConverter,
  },
  {
    id: "unicode-inspector",
    name: "Unicode inspector",
    category: "encoding",
    description: "Inspect code points, UTF-8 bytes, categories and entities.",
    keywords: ["unicode", "code point", "utf-8", "utf-16", "emoji", "characters"],
    component: UnicodeInspector,
  },
  {
    id: "uuid-generator",
    name: "UUID generator",
    category: "data",
    description: "Generate random v4 or time-ordered v7 UUIDs.",
    keywords: ["uuid", "guid", "v4", "v7", "random", "identifier"],
    component: UuidGenerator,
  },
  {
    id: "json-formatter",
    name: "JSON formatter",
    category: "data",
    description: "Pretty-print JSON with configurable indentation.",
    keywords: ["json", "format", "pretty", "indent", "beautify"],
    component: JsonFormatter,
  },
  {
    id: "json-validator",
    name: "JSON validator",
    category: "data",
    description: "Validate JSON and summarise its structure.",
    keywords: ["json", "validate", "lint", "syntax", "error"],
    component: JsonValidator,
  },
  {
    id: "json-minifier",
    name: "JSON minifier",
    category: "data",
    description: "Remove whitespace and measure the size savings.",
    keywords: ["json", "minify", "compact", "size", "compress"],
    component: JsonMinifier,
  },
  {
    id: "json-to-typescript",
    name: "JSON to TypeScript",
    category: "data",
    description: "Infer interfaces from a JSON sample.",
    keywords: ["json", "typescript", "interface", "types", "generate"],
    component: JsonToTypeScript,
  },
  {
    id: "yaml-formatter",
    name: "YAML formatter & validator",
    category: "data",
    description: "Format YAML and locate syntax errors by line.",
    keywords: ["yaml", "yml", "format", "validate", "indent"],
    component: YamlFormatter,
  },
  {
    id: "unix-timestamp",
    name: "Unix timestamp converter",
    category: "development",
    description: "Convert between Unix timestamps and readable dates.",
    keywords: ["unix", "timestamp", "epoch", "time", "date", "seconds"],
    component: UnixTimestamp,
  },
  {
    id: "date-converter",
    name: "Date & time converter",
    category: "development",
    description: "Format dates in any time zone and inspect components.",
    keywords: ["date", "time", "timezone", "iso", "rfc", "convert"],
    component: DateConverter,
  },
  {
    id: "cron-explainer",
    name: "Cron explainer",
    category: "development",
    description: "Explain cron expressions and list the next runs.",
    keywords: ["cron", "schedule", "expression", "next", "jobs"],
    component: CronExplainer,
  },
  {
    id: "regex-tester",
    name: "Regex tester",
    category: "development",
    description: "Test patterns, inspect groups and preview replacements.",
    keywords: ["regex", "regexp", "pattern", "match", "groups", "replace"],
    component: RegexTester,
  },
  {
    id: "lorem-ipsum",
    name: "Lorem Ipsum generator",
    category: "development",
    description: "Generate placeholder paragraphs, sentences or words.",
    keywords: ["lorem", "ipsum", "placeholder", "dummy", "text", "generate"],
    component: LoremIpsum,
  },
  {
    id: "sql-formatter",
    name: "SQL formatter",
    category: "development",
    description: "Format SQL with clause-aware indentation.",
    keywords: ["sql", "format", "query", "select", "database"],
    component: SqlFormatter,
  },
  {
    id: "html-formatter",
    name: "HTML formatter",
    category: "development",
    description: "Indent HTML while preserving raw content.",
    keywords: ["html", "format", "indent", "markup", "beautify"],
    component: HtmlFormatter,
  },
  {
    id: "css-formatter",
    name: "CSS formatter",
    category: "development",
    description: "Format rules, declarations and at-rules.",
    keywords: ["css", "format", "styles", "indent", "media query"],
    component: CssFormatter,
  },
  {
    id: "url-parser",
    name: "URL parser",
    category: "network",
    description: "Break a URL into protocol, host, path and query.",
    keywords: ["url", "parse", "host", "protocol", "path", "query"],
    component: UrlParser,
  },
  {
    id: "query-params",
    name: "Query parameter inspector",
    category: "network",
    description: "Read decoded query parameters, duplicates and encoding.",
    keywords: ["query", "params", "parameters", "url", "decode", "duplicates"],
    component: QueryParams,
  },
  {
    id: "http-status",
    name: "HTTP status codes",
    category: "network",
    description: "Look up the meaning of every standard status code.",
    keywords: ["http", "status", "404", "500", "response", "codes"],
    component: HttpStatus,
  },
  {
    id: "mime-types",
    name: "MIME types",
    category: "network",
    description: "Find media types and their file extensions.",
    keywords: ["mime", "content-type", "media type", "file extension"],
    component: MimeTypes,
  },
  {
    id: "http-headers",
    name: "HTTP headers",
    category: "network",
    description: "Reference common request and response headers.",
    keywords: ["http", "headers", "request", "response", "cors", "cache"],
    component: HttpHeaders,
  },
];

const byId = new Map(tools.map((tool) => [tool.id, tool]));

export function getTool(id: string): ToolDefinition | undefined {
  return byId.get(id);
}

export function categoryName(id: CategoryId): string {
  return categories.find((category) => category.id === id)?.name ?? id;
}

export function searchTools(query: string): ToolDefinition[] {
  const needle = query.trim().toLowerCase();
  if (needle === "") return tools;
  const terms = needle.split(/\s+/);
  return tools
    .map((tool) => {
      const haystack = [tool.name, tool.description, categoryName(tool.category), ...tool.keywords]
        .join(" ")
        .toLowerCase();
      if (!terms.every((term) => haystack.includes(term))) return null;
      let score = 0;
      if (tool.name.toLowerCase().startsWith(needle)) score += 100;
      else if (tool.name.toLowerCase().includes(needle)) score += 40;
      if (tool.keywords.some((keyword) => keyword.toLowerCase() === needle)) score += 30;
      return { tool, score };
    })
    .filter((entry): entry is { tool: ToolDefinition; score: number } => entry !== null)
    .sort((a, b) => b.score - a.score || a.tool.name.localeCompare(b.tool.name))
    .map((entry) => entry.tool);
}
