const TOKEN_RE =
  /\/\*[\s\S]*?\*\/|url\([^)]*\)|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[{};:]|[^\s{};:]+|\s+/g;

const RULE_CONTAINERS = ["@media", "@supports", "@container", "@layer", "@keyframes", "@scope", "@document"];

export interface CssFormatOptions {
  indent?: number;
}

function isRuleContext(header: string): boolean {
  const lower = header.trim().toLowerCase();
  return RULE_CONTAINERS.some((prefix) => lower.startsWith(prefix));
}

export function formatCss(input: string, options: CssFormatOptions = {}): string {
  const indentSize = Math.min(Math.max(options.indent ?? 2, 1), 8);
  const unit = " ".repeat(indentSize);
  const tokens = input.match(TOKEN_RE) ?? [];
  let indent = 0;
  let context: "rules" | "declarations" = "rules";
  const stack: Array<"rules" | "declarations"> = [];
  let buffer = "";
  const output: string[] = [];

  const line = (text: string): void => {
    if (text.trim() !== "") output.push(`${unit.repeat(Math.max(indent, 0))}${text.trim()}`);
  };
  const flushDeclaration = (withSemicolon = true): void => {
    const text = buffer.trim();
    if (text === "") return;
    const ended = /;$/.test(text) || /^@/.test(text) || text.endsWith("}");
    line(withSemicolon && !ended ? `${text};` : text);
    buffer = "";
  };

  for (const token of tokens) {
    if (/^\s+$/.test(token)) {
      if (buffer !== "" && !buffer.endsWith(" ")) buffer += " ";
      continue;
    }
    if (token.startsWith("/*")) {
      if (buffer.trim() !== "") {
        if (context === "declarations") flushDeclaration(true);
        else line(buffer);
        buffer = "";
      }
      line(token);
      continue;
    }
    if (token === "{") {
      const header = buffer.trim();
      line(`${header} {`);
      stack.push(context);
      context = isRuleContext(header) ? "rules" : "declarations";
      indent += 1;
      buffer = "";
      continue;
    }
    if (token === "}") {
      if (buffer.trim() !== "" && context === "declarations") flushDeclaration(true);
      else if (buffer.trim() !== "") line(buffer);
      buffer = "";
      indent = Math.max(indent - 1, 0);
      context = stack.pop() ?? "rules";
      line("}");
      if (indent === 0) output.push("");
      continue;
    }
    if (token === ";") {
      const text = buffer.trim();
      if (context === "declarations") {
        if (text !== "") line(text.endsWith(";") ? text : `${text};`);
        buffer = "";
      } else {
        if (text !== "") line(text.endsWith(";") ? text : `${text};`);
        buffer = "";
      }
      continue;
    }
    if (token === ":") {
      if (context === "declarations" && !buffer.includes(":")) {
        buffer = `${buffer.trimEnd()}: `;
      } else {
        buffer += ":";
      }
      continue;
    }
    buffer += token;
  }
  if (buffer.trim() !== "") line(buffer);

  return output
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
