import { err, ok, type Result } from "./result";

function bytesToBinary(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + chunk)));
  }
  return binary;
}

export function encodeBase64(value: string, urlSafe = false): string {
  const bytes = new TextEncoder().encode(value);
  let encoded = btoa(bytesToBinary(bytes));
  if (urlSafe) encoded = encoded.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return encoded;
}

export function decodeBase64(value: string, allowUrlSafe = true): Result<string> {
  let input = value.trim();
  const dataUrl = /^data:[^;]*;base64,/i.exec(input);
  if (dataUrl) input = input.slice(dataUrl[0].length);
  input = input.replace(/\s+/g, "");
  if (input === "") return err("Input is empty.");
  if (allowUrlSafe) input = input.replace(/-/g, "+").replace(/_/g, "/");
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(input)) {
    return err("Input contains characters that are not valid Base64.");
  }
  const unpadded = input.replace(/=+$/, "");
  if (unpadded.length % 4 === 1) return err("Input has an impossible Base64 length.");
  const padded = unpadded.padEnd(unpadded.length + ((4 - (unpadded.length % 4)) % 4), "=");
  try {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return ok(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    return err("Decoded bytes are not valid UTF-8 text.");
  }
}

export type UrlEncodeMode = "component" | "uri";

export function encodeUrl(value: string, mode: UrlEncodeMode = "component"): Result<string> {
  try {
    return ok(mode === "uri" ? encodeURI(value) : encodeURIComponent(value));
  } catch {
    return err("Input contains an unpaired surrogate and cannot be encoded.");
  }
}

export function decodeUrl(value: string, mode: UrlEncodeMode = "component"): Result<string> {
  try {
    return ok(mode === "uri" ? decodeURI(value) : decodeURIComponent(value));
  } catch {
    return err("Input contains malformed percent-encoding.");
  }
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00a0",
  copy: "©",
  reg: "®",
  trade: "™",
  euro: "€",
  pound: "£",
  yen: "¥",
  cent: "¢",
  curren: "¤",
  deg: "°",
  plusmn: "±",
  times: "×",
  divide: "÷",
  frac12: "½",
  frac14: "¼",
  frac34: "¾",
  sup1: "¹",
  sup2: "²",
  sup3: "³",
  micro: "µ",
  para: "¶",
  sect: "§",
  middot: "·",
  bull: "•",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  laquo: "«",
  raquo: "»",
  lsaquo: "‹",
  rsaquo: "›",
  dagger: "†",
  Dagger: "‡",
  permil: "‰",
  prime: "′",
  Prime: "″",
  larr: "←",
  rarr: "→",
  uarr: "↑",
  darr: "↓",
  harr: "↔",
  crarr: "↵",
  lArr: "⇐",
  rArr: "⇒",
  hArr: "⇔",
  forall: "∀",
  part: "∂",
  exist: "∃",
  empty: "∅",
  nabla: "∇",
  isin: "∈",
  notin: "∉",
  ni: "∋",
  prod: "∏",
  sum: "∑",
  minus: "−",
  lowast: "∗",
  radic: "√",
  prop: "∝",
  infin: "∞",
  ang: "∠",
  and: "∧",
  or: "∨",
  cap: "∩",
  cup: "∪",
  int: "∫",
  there4: "∴",
  sim: "∼",
  cong: "≅",
  asymp: "≈",
  ne: "≠",
  equiv: "≡",
  le: "≤",
  ge: "≥",
  sub: "⊂",
  sup: "⊃",
  nsub: "⊄",
  sube: "⊆",
  supe: "⊇",
  oplus: "⊕",
  otimes: "⊗",
  perp: "⊥",
  sdot: "⋅",
  lceil: "⌈",
  rceil: "⌉",
  lfloor: "⌊",
  rfloor: "⌋",
  lang: "⟨",
  rang: "⟩",
  spades: "♠",
  clubs: "♣",
  hearts: "♥",
  diams: "♦",
  loz: "◊",
  star: "☆",
  starf: "★",
  check: "✓",
  cross: "✗",
  alpha: "α",
  beta: "β",
  gamma: "γ",
  delta: "δ",
  epsilon: "ε",
  zeta: "ζ",
  eta: "η",
  theta: "θ",
  iota: "ι",
  kappa: "κ",
  lambda: "λ",
  mu: "μ",
  nu: "ν",
  xi: "ξ",
  omicron: "ο",
  pi: "π",
  rho: "ρ",
  sigma: "σ",
  sigmaf: "ς",
  tau: "τ",
  upsilon: "υ",
  phi: "φ",
  chi: "χ",
  psi: "ψ",
  omega: "ω",
  Alpha: "Α",
  Beta: "Β",
  Gamma: "Γ",
  Delta: "Δ",
  Epsilon: "Ε",
  Zeta: "Ζ",
  Eta: "Η",
  Theta: "Θ",
  Iota: "Ι",
  Kappa: "Κ",
  Lambda: "Λ",
  Mu: "Μ",
  Nu: "Ν",
  Xi: "Ξ",
  Omicron: "Ο",
  Pi: "Π",
  Rho: "Ρ",
  Sigma: "Σ",
  Tau: "Τ",
  Upsilon: "Υ",
  Phi: "Φ",
  Chi: "Χ",
  Psi: "Ψ",
  Omega: "Ω",
};

export interface HtmlEncodeOptions {
  nonAscii?: boolean;
  numeric?: boolean;
}

export function encodeHtmlEntities(value: string, options: HtmlEncodeOptions = {}): string {
  const { nonAscii = false, numeric = false } = options;
  const named: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  let output = "";
  for (const char of value) {
    const codePoint = char.codePointAt(0) ?? 0;
    if (char in named) {
      output += numeric ? `&#${codePoint};` : named[char];
    } else if (nonAscii && codePoint > 126) {
      output += `&#x${codePoint.toString(16).toUpperCase()};`;
    } else {
      output += char;
    }
  }
  return output;
}

export function decodeHtmlEntities(value: string): string {
  return value.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|[a-zA-Z][a-zA-Z0-9]+);/g, (match, body: string) => {
    if (body.startsWith("#x") || body.startsWith("#X")) {
      const codePoint = Number.parseInt(body.slice(2), 16);
      return isValidCodePoint(codePoint) ? String.fromCodePoint(codePoint) : match;
    }
    if (body.startsWith("#")) {
      const codePoint = Number.parseInt(body.slice(1), 10);
      return isValidCodePoint(codePoint) ? String.fromCodePoint(codePoint) : match;
    }
    return NAMED_ENTITIES[body] ?? match;
  });
}

function isValidCodePoint(codePoint: number): boolean {
  return (
    Number.isInteger(codePoint) &&
    codePoint >= 0 &&
    codePoint <= 0x10ffff &&
    !(codePoint >= 0xd800 && codePoint <= 0xdfff)
  );
}

export type HexSeparator = "space" | "none" | "0x" | "backslash" | "colon";

export const HEX_SEPARATORS: Array<{ value: HexSeparator; label: string }> = [
  { value: "space", label: "48 65 6C 6C 6F" },
  { value: "none", label: "48656C6C6F" },
  { value: "0x", label: "0x48 0x65" },
  { value: "backslash", label: "\\x48\\x65" },
  { value: "colon", label: "48:65:6C" },
];

export function encodeHex(value: string, separator: HexSeparator = "space"): string {
  const bytes = new TextEncoder().encode(value);
  const pairs = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0").toUpperCase());
  switch (separator) {
    case "none":
      return pairs.join("");
    case "0x":
      return pairs.map((pair) => `0x${pair}`).join(" ");
    case "backslash":
      return pairs.map((pair) => `\\x${pair}`).join("");
    case "colon":
      return pairs.join(":");
    case "space":
    default:
      return pairs.join(" ");
  }
}

export function decodeHex(value: string): Result<string> {
  const cleaned = value
    .replace(/\\x/gi, " ")
    .replace(/0x/gi, " ")
    .replace(/[^0-9a-fA-F]/g, "");
  if (cleaned === "") return err("Input contains no hexadecimal digits.");
  if (cleaned.length % 2 !== 0) return err("Hexadecimal input must contain an even number of digits.");
  const bytes = new Uint8Array(cleaned.length / 2);
  for (let i = 0; i < cleaned.length; i += 2) {
    bytes[i / 2] = Number.parseInt(cleaned.slice(i, i + 2), 16);
  }
  try {
    return ok(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    return err("Decoded bytes are not valid UTF-8 text.");
  }
}

export interface CodePointInfo {
  index: number;
  char: string;
  codePoint: number;
  hex: string;
  decimal: number;
  utf8: string;
  utf16: string;
  html: string;
  category: string;
}

function categorize(char: string, codePoint: number): string {
  if (codePoint === 0) return "Null";
  if (/\p{Lu}/u.test(char)) return "Uppercase letter";
  if (/\p{Ll}/u.test(char)) return "Lowercase letter";
  if (/\p{Lt}/u.test(char)) return "Titlecase letter";
  if (/\p{Lm}/u.test(char)) return "Modifier letter";
  if (/\p{Lo}/u.test(char)) return "Other letter";
  if (/\p{Nd}/u.test(char)) return "Decimal digit";
  if (/\p{Nl}/u.test(char)) return "Letter number";
  if (/\p{No}/u.test(char)) return "Other number";
  if (/\p{Mn}/u.test(char)) return "Nonspacing mark";
  if (/\p{Mc}/u.test(char)) return "Spacing mark";
  if (/\p{Me}/u.test(char)) return "Enclosing mark";
  if (/\p{Pc}/u.test(char)) return "Connector punctuation";
  if (/\p{Pd}/u.test(char)) return "Dash punctuation";
  if (/\p{Ps}/u.test(char)) return "Open punctuation";
  if (/\p{Pe}/u.test(char)) return "Close punctuation";
  if (/\p{Pi}/u.test(char)) return "Initial quote";
  if (/\p{Pf}/u.test(char)) return "Final quote";
  if (/\p{Po}/u.test(char)) return "Other punctuation";
  if (/\p{Sm}/u.test(char)) return "Math symbol";
  if (/\p{Sc}/u.test(char)) return "Currency symbol";
  if (/\p{Sk}/u.test(char)) return "Modifier symbol";
  if (/\p{So}/u.test(char)) return "Other symbol";
  if (/\p{Zs}/u.test(char)) return "Space separator";
  if (/\p{Zl}/u.test(char)) return "Line separator";
  if (/\p{Zp}/u.test(char)) return "Paragraph separator";
  if (/\p{Cc}/u.test(char)) return "Control character";
  if (/\p{Cf}/u.test(char)) return "Format character";
  if (/\p{Cs}/u.test(char)) return "Surrogate";
  if (/\p{Co}/u.test(char)) return "Private use";
  if (/\p{Cn}/u.test(char)) return "Unassigned";
  return "Unknown";
}

export function inspectUnicode(value: string, limit = 500): CodePointInfo[] {
  const encoder = new TextEncoder();
  const entries: CodePointInfo[] = [];
  let index = 0;
  for (const char of value) {
    if (entries.length >= limit) break;
    const codePoint = char.codePointAt(0) ?? 0;
    const utf8 = Array.from(encoder.encode(char), (byte) => byte.toString(16).padStart(2, "0").toUpperCase()).join(" ");
    const utf16 = Array.from({ length: char.length }, (_item, offset) =>
      char.charCodeAt(offset).toString(16).padStart(4, "0").toUpperCase(),
    ).join(" ");
    entries.push({
      index,
      char,
      codePoint,
      hex: `U+${codePoint.toString(16).padStart(4, "0").toUpperCase()}`,
      decimal: codePoint,
      utf8,
      utf16,
      html: `&#${codePoint};`,
      category: categorize(char, codePoint),
    });
    index += 1;
  }
  return entries;
}
