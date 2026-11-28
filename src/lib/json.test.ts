import { describe, expect, it } from "vitest";
import { formatJson, jsonToTypeScript, minifyJson, parseJson, validateJson } from "./json";

describe("JSON formatting", () => {
  it("formats with the requested indent", () => {
    const result = formatJson('{"a":1}', 4);
    expect(result.ok && result.value).toBe('{\n    "a": 1\n}');
  });

  it("sorts keys recursively", () => {
    const result = formatJson('{"b":1,"a":{"d":2,"c":3}}', 2, true);
    expect(result.ok && result.value).toBe('{\n  "a": {\n    "c": 3,\n    "d": 2\n  },\n  "b": 1\n}');
  });

  it("reports invalid JSON with a position", () => {
    const result = formatJson("{oops}");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/line 1, column 2/);
  });

  it("rejects empty input", () => {
    expect(parseJson("   ").ok).toBe(false);
  });
});

describe("JSON validation", () => {
  it("summarises structure", () => {
    const result = validateJson('{"a":[1,2],"b":{"c":true}}');
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.summary.rootType).toBe("object");
      expect(result.value.summary.keys).toBe(2);
      expect(result.value.summary.depth).toBe(2);
      expect(result.value.summary.nodes).toBe(6);
    }
  });

  it("reports a syntax error", () => {
    const result = validateJson('{"a": }');
    expect(result.ok).toBe(false);
  });
});

describe("JSON minifier", () => {
  it("removes whitespace", () => {
    const result = minifyJson('{\n  "a": 1,\n  "b": [1, 2]\n}');
    expect(result.ok && result.value.output).toBe('{"a":1,"b":[1,2]}');
    if (result.ok) expect(result.value.minifiedBytes).toBeLessThan(result.value.originalBytes);
  });
});

describe("JSON to TypeScript", () => {
  it("generates nested interfaces", () => {
    const result = jsonToTypeScript(
      '{"id":1,"name":"Ada","tags":["a","b"],"address":{"city":"Zurich"},"active":true}',
      { rootName: "User" },
    );
    expect(result.ok).toBe(true);
    const code = result.ok ? result.value : "";
    expect(code).toContain("export interface User {");
    expect(code).toContain("id: number;");
    expect(code).toContain("tags: string[];");
    expect(code).toContain("address: UserAddress;");
    expect(code).toContain("export interface UserAddress {");
    expect(code.indexOf("export interface User {")).toBeLessThan(code.indexOf("export interface UserAddress"));
  });

  it("marks properties missing from array items as optional", () => {
    const result = jsonToTypeScript('{"items":[{"a":1},{"b":"x"}]}');
    expect(result.ok).toBe(true);
    const code = result.ok ? result.value : "";
    expect(code).toContain("a?: number;");
    expect(code).toContain("b?: string;");
    expect(code).toContain("items: RootItems[];");
  });

  it("handles unions and null", () => {
    const result = jsonToTypeScript('{"value": [1, "two", null]}', { style: "type" });
    expect(result.ok).toBe(true);
    const code = result.ok ? result.value : "";
    expect(code).toContain("value: (number | string | null)[];");
    expect(code).toContain("export type Root = {");
  });

  it("supports a top-level array", () => {
    const result = jsonToTypeScript('[{"id":1}]', { rootName: "Row" });
    expect(result.ok).toBe(true);
    const code = result.ok ? result.value : "";
    expect(code).toContain("export type Row = RowItem[];");
    expect(code).toContain("export interface RowItem {");
  });

  it("rejects invalid JSON", () => {
    expect(jsonToTypeScript("{").ok).toBe(false);
  });
});
