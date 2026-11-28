const VOID_ELEMENTS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

const RAW_ELEMENTS = new Set(["script", "style", "pre", "textarea"]);

type HtmlNode =
  | { type: "element"; name: string; attrs: string; selfClosing: boolean; children: HtmlNode[]; raw: string }
  | { type: "text"; value: string }
  | { type: "comment"; value: string }
  | { type: "doctype"; value: string };

interface OpenElement {
  name: string;
  node: Extract<HtmlNode, { type: "element" }>;
}

function normalizeAttributes(raw: string): string {
  return raw
    .replace(/\s+/g, " ")
    .replace(/\s*=\s*/g, "=")
    .trim();
}

function parseHtml(input: string): HtmlNode[] {
  const root: HtmlNode[] = [];
  const stack: OpenElement[] = [];
  const current = (): HtmlNode[] => (stack.length ? stack[stack.length - 1].node.children : root);
  let cursor = 0;

  while (cursor < input.length) {
    if (input.startsWith("<!--", cursor)) {
      const end = input.indexOf("-->", cursor + 4);
      const value = input.slice(cursor, end === -1 ? input.length : end + 3);
      current().push({ type: "comment", value });
      cursor = end === -1 ? input.length : end + 3;
      continue;
    }
    if (input.startsWith("<!", cursor)) {
      const end = input.indexOf(">", cursor);
      const value = input.slice(cursor, end === -1 ? input.length : end + 1);
      current().push({ type: "doctype", value });
      cursor = end === -1 ? input.length : end + 1;
      continue;
    }
    if (input.startsWith("</", cursor)) {
      const match = /^<\/([a-zA-Z][\w:-]*)\s*>/.exec(input.slice(cursor));
      if (match) {
        const name = match[1].toLowerCase();
        const closingIndex = [...stack].reverse().findIndex((entry) => entry.name === name);
        if (closingIndex >= 0) stack.splice(stack.length - 1 - closingIndex, closingIndex + 1);
        cursor += match[0].length;
        continue;
      }
    }
    if (input[cursor] === "<" && /[a-zA-Z]/.test(input[cursor + 1] ?? "")) {
      const match = /^<([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/.exec(input.slice(cursor));
      if (match) {
        const name = match[1].toLowerCase();
        const rawAttributes = match[2] ?? "";
        const selfClosing = /\/\s*$/.test(rawAttributes);
        const attrs = normalizeAttributes(rawAttributes.replace(/\/\s*$/, ""));
        const node: Extract<HtmlNode, { type: "element" }> = {
          type: "element",
          name,
          attrs,
          selfClosing,
          children: [],
          raw: "",
        };
        current().push(node);
        cursor += match[0].length;
        if (RAW_ELEMENTS.has(name) && !selfClosing) {
          const closeRe = new RegExp(`</${name}\\s*>`, "i");
          const rest = input.slice(cursor);
          const closeMatch = closeRe.exec(rest);
          const content = closeMatch ? rest.slice(0, closeMatch.index) : rest;
          node.raw = content;
          cursor += content.length + (closeMatch ? closeMatch[0].length : 0);
        } else if (!selfClosing && !VOID_ELEMENTS.has(name)) {
          stack.push({ name, node });
        }
        continue;
      }
    }
    const nextTag = input.indexOf("<", cursor + 1);
    const text = input.slice(cursor, nextTag === -1 ? input.length : nextTag);
    if (text) current().push({ type: "text", value: text });
    cursor = nextTag === -1 ? input.length : nextTag;
  }
  return root;
}

function meaningfulChildren(node: Extract<HtmlNode, { type: "element" }>): HtmlNode[] {
  return node.children.filter((child) => child.type !== "text" || child.value.trim() !== "");
}

function attrsSuffix(attrs: string): string {
  return attrs ? ` ${attrs}` : "";
}

function formatNode(node: HtmlNode, depth: number, out: string[], indent: string): void {
  const pad = indent.repeat(depth);
  if (node.type === "doctype") {
    out.push(`${pad}${node.value}`);
    return;
  }
  if (node.type === "comment") {
    out.push(`${pad}${node.value}`);
    return;
  }
  if (node.type === "text") {
    const text = node.value.replace(/\s+/g, " ").trim();
    if (text) out.push(`${pad}${text}`);
    return;
  }

  const open = `<${node.name}${attrsSuffix(node.attrs)}>`;
  const close = `</${node.name}>`;

  if (node.selfClosing) {
    out.push(`${pad}<${node.name}${attrsSuffix(node.attrs)} />`);
    return;
  }
  if (VOID_ELEMENTS.has(node.name)) {
    out.push(`${pad}${open}`);
    return;
  }
  if (RAW_ELEMENTS.has(node.name)) {
    const content = node.raw.replace(/^\n+|\n+$/g, "");
    if (content.trim() === "") {
      out.push(`${pad}${open}${close}`);
      return;
    }
    out.push(`${pad}${open}`);
    for (const rawLine of content.split("\n")) {
      out.push(`${indent.repeat(depth + 1)}${rawLine}`);
    }
    out.push(`${pad}${close}`);
    return;
  }

  const children = meaningfulChildren(node);
  if (children.length === 0) {
    out.push(`${pad}${open}${close}`);
    return;
  }
  if (children.length === 1 && children[0].type === "text") {
    const text = children[0].value.replace(/\s+/g, " ").trim();
    if (text.length > 0 && text.length <= 100 && !text.includes("\n")) {
      out.push(`${pad}${open}${text}${close}`);
      return;
    }
  }

  out.push(`${pad}${open}`);
  for (const child of children) formatNode(child, depth + 1, out, indent);
  out.push(`${pad}${close}`);
}

export interface HtmlFormatOptions {
  indent?: number;
}

export function formatHtml(input: string, options: HtmlFormatOptions = {}): string {
  const indent = " ".repeat(Math.min(Math.max(options.indent ?? 2, 1), 8));
  const nodes = parseHtml(input);
  const out: string[] = [];
  for (const node of nodes) formatNode(node, 0, out, indent);
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
