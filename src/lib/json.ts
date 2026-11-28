import { err, ok, type Result } from "./result";

export type JsonValue =
  | null
  | boolean
  | number
  | string
  | JsonValue[]
  | { [key: string]: JsonValue };

export interface JsonSummary {
  rootType: string;
  keys: number;
  depth: number;
  nodes: number;
  bytes: number;
  minifiedBytes: number;
}

function describeError(input: string, message: string): string {
  const positionMatch = /position (\d+)/.exec(message);
  if (positionMatch) {
    const position = Number(positionMatch[1]);
    const before = input.slice(0, position);
    const line = before.split("\n").length;
    const column = position - before.lastIndexOf("\n");
    const cleaned = message.replace(/\s*in JSON at position[\s\S]*$/i, "");
    return `${cleaned} (line ${line}, column ${column})`;
  }
  return message;
}

export function parseJson(input: string): Result<JsonValue> {
  if (input.trim() === "") return err("Input is empty.");
  try {
    return ok(JSON.parse(input) as JsonValue);
  } catch (error) {
    return err(describeError(input, error instanceof Error ? error.message : String(error)));
  }
}

function sortValue(value: JsonValue): JsonValue {
  if (Array.isArray(value)) return value.map(sortValue);
  if (value !== null && typeof value === "object") {
    return Object.keys(value)
      .sort()
      .reduce<Record<string, JsonValue>>((acc, key) => {
        acc[key] = sortValue(value[key]);
        return acc;
      }, {});
  }
  return value;
}

export type JsonIndent = 2 | 4 | "tab";

export function formatJson(
  input: string,
  indent: JsonIndent = 2,
  sortKeys = false,
): Result<string> {
  const parsed = parseJson(input);
  if (!parsed.ok) return parsed;
  const value = sortKeys ? sortValue(parsed.value) : parsed.value;
  return ok(JSON.stringify(value, null, indent === "tab" ? "\t" : indent));
}

export function minifyJson(input: string): Result<{ output: string; originalBytes: number; minifiedBytes: number }> {
  const parsed = parseJson(input);
  if (!parsed.ok) return parsed;
  const output = JSON.stringify(parsed.value);
  return ok({
    output,
    originalBytes: new TextEncoder().encode(input).length,
    minifiedBytes: new TextEncoder().encode(output).length,
  });
}

function measure(value: JsonValue): { depth: number; nodes: number } {
  if (Array.isArray(value)) {
    let depth = 1;
    let nodes = 1;
    for (const item of value) {
      const inner = measure(item);
      depth = Math.max(depth, inner.depth + 1);
      nodes += inner.nodes;
    }
    return { depth, nodes };
  }
  if (value !== null && typeof value === "object") {
    let depth = 1;
    let nodes = 1;
    for (const key of Object.keys(value)) {
      const inner = measure(value[key]);
      depth = Math.max(depth, inner.depth + 1);
      nodes += inner.nodes;
    }
    return { depth, nodes };
  }
  return { depth: 0, nodes: 1 };
}

export function validateJson(input: string): Result<{ summary: JsonSummary; formatted: string }> {
  const parsed = parseJson(input);
  if (!parsed.ok) return parsed;
  const value = parsed.value;
  const { depth, nodes } = measure(value);
  const formatted = JSON.stringify(value, null, 2);
  const rootType = Array.isArray(value)
    ? "array"
    : value === null
      ? "null"
      : typeof value;
  return ok({
    summary: {
      rootType,
      keys: value !== null && typeof value === "object" && !Array.isArray(value) ? Object.keys(value).length : 0,
      depth,
      nodes,
      bytes: new TextEncoder().encode(input).length,
      minifiedBytes: new TextEncoder().encode(JSON.stringify(value)).length,
    },
    formatted,
  });
}

/* ---------- JSON to TypeScript ---------- */

type PrimitiveName = "string" | "number" | "boolean" | "null";

type Inferred =
  | { kind: "primitive"; type: PrimitiveName }
  | { kind: "array"; element: Inferred }
  | { kind: "object"; props: Map<string, { type: Inferred; optional: boolean }> }
  | { kind: "union"; members: Inferred[] }
  | { kind: "unknown" };

function infer(value: JsonValue): Inferred {
  if (value === null) return { kind: "primitive", type: "null" };
  if (Array.isArray(value)) {
    if (value.length === 0) return { kind: "array", element: { kind: "unknown" } };
    return { kind: "array", element: value.map(infer).reduce(merge) };
  }
  if (typeof value === "object") {
    const props = new Map<string, { type: Inferred; optional: boolean }>();
    for (const key of Object.keys(value)) props.set(key, { type: infer(value[key]), optional: false });
    return { kind: "object", props };
  }
  return { kind: "primitive", type: typeof value as PrimitiveName };
}

function typeKey(node: Inferred): string {
  switch (node.kind) {
    case "primitive":
      return node.type;
    case "unknown":
      return "unknown";
    case "array":
      return `[${typeKey(node.element)}]`;
    case "union":
      return node.members.map(typeKey).join("|");
    case "object":
      return `{${Array.from(node.props, ([key, prop]) => `${key}${prop.optional ? "?" : ""}:${typeKey(prop.type)}`).join(",")}}`;
  }
}

function merge(a: Inferred, b: Inferred): Inferred {
  if (a.kind === "unknown") return b;
  if (b.kind === "unknown") return a;
  if (a.kind === "primitive" && b.kind === "primitive" && a.type === b.type) return a;
  if (a.kind === "array" && b.kind === "array") {
    return { kind: "array", element: merge(a.element, b.element) };
  }
  if (a.kind === "object" && b.kind === "object") {
    const props = new Map<string, { type: Inferred; optional: boolean }>();
    const keys = new Set([...a.props.keys(), ...b.props.keys()]);
    for (const key of keys) {
      const left = a.props.get(key);
      const right = b.props.get(key);
      if (left && right) {
        props.set(key, {
          type: merge(left.type, right.type),
          optional: left.optional || right.optional,
        });
      } else if (left) {
        props.set(key, { type: left.type, optional: true });
      } else if (right) {
        props.set(key, { type: right.type, optional: true });
      }
    }
    return { kind: "object", props };
  }
  const members: Inferred[] = [];
  for (const node of [...(a.kind === "union" ? a.members : [a]), ...(b.kind === "union" ? b.members : [b])]) {
    if (!members.some((existing) => typeKey(existing) === typeKey(node))) members.push(node);
  }
  return members.length === 1 ? members[0] : { kind: "union", members };
}

export function sanitizeTypeName(value: string, fallback = "Root"): string {
  const cleaned = value
    .replace(/[^A-Za-z0-9]+(.)?/g, (_match, next: string | undefined) => (next ? next.toUpperCase() : ""))
    .replace(/^[^A-Za-z_$]+/, "")
    .replace(/^./, (char) => char.toUpperCase());
  if (!cleaned) return fallback;
  return /^[A-Za-z_$]/.test(cleaned) ? cleaned : `${fallback}${cleaned}`;
}

function formatKey(key: string): string {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key) ? key : JSON.stringify(key);
}

export interface TypeScriptOptions {
  rootName?: string;
  style?: "interface" | "type";
}

export function jsonToTypeScript(input: string, options: TypeScriptOptions = {}): Result<string> {
  const parsed = parseJson(input);
  if (!parsed.ok) return parsed;
  const style = options.style ?? "interface";
  const rootName = sanitizeTypeName(options.rootName?.trim() || "Root");
  const declarations: string[] = [];
  const used = new Set<string>([rootName]);

  const uniqueName = (base: string): string => {
    if (!used.has(base)) {
      used.add(base);
      return base;
    }
    let counter = 2;
    while (used.has(`${base}${counter}`)) counter += 1;
    const name = `${base}${counter}`;
    used.add(name);
    return name;
  };

  const emit = (node: Inferred, hint: string, isRoot = false): string => {
    switch (node.kind) {
      case "primitive":
        return node.type;
      case "unknown":
        return "unknown";
      case "union": {
        const members = node.members.map((member) => emit(member, hint));
        return members.join(" | ");
      }
      case "array": {
        const inner = emit(node.element, hint);
        const needsParens = node.element.kind === "union";
        return needsParens ? `(${inner})[]` : `${inner}[]`;
      }
      case "object": {
        if (node.props.size === 0) return "Record<string, never>";
        const name = isRoot ? rootName : uniqueName(hint || "Nested");
        const lines: string[] = [];
        for (const [key, prop] of node.props) {
          const hintBase = sanitizeTypeName(key, "Field");
          const type = emit(prop.type, `${name}${hintBase}`);
          lines.push(`  ${formatKey(key)}${prop.optional ? "?" : ""}: ${type};`);
        }
        const body = `{\n${lines.join("\n")}\n}`;
        declarations.push(
          isRoot && style === "type" ? `export type ${name} = ${body};` : style === "interface" ? `export interface ${name} ${body}` : `export type ${name} = ${body};`,
        );
        return name;
      }
    }
  };

  const root = infer(parsed.value);
  if (root.kind === "object" && root.props.size > 0) {
    // Reserve the root name before nested declarations are generated.
    emit(root, rootName, true);
  } else {
    const type = emit(root, root.kind === "array" ? `${rootName}Item` : rootName);
    declarations.push(`export type ${rootName} = ${type};`);
  }

  // Root declarations are pushed last (children first); move the root to the top for readability.
  const rootDeclarationIndex = declarations.findIndex((declaration) =>
    declaration.startsWith(`export interface ${rootName} `) || declaration.startsWith(`export type ${rootName} =`),
  );
  if (rootDeclarationIndex > 0) {
    const [rootDeclaration] = declarations.splice(rootDeclarationIndex, 1);
    declarations.unshift(rootDeclaration);
  }

  return ok(declarations.join("\n\n"));
}
