import { describe, expect, it } from "vitest";
import {
  dateParts,
  formatInZone,
  parseTimestamp,
  relativeTime,
  timeZoneOffset,
  timestampRows,
} from "./datetime";
import { generateLorem } from "./lorem";
import { httpHeaders, mimeTypes, parseQuery, parseUrl, searchReference, statusCodes } from "./network";
import { highlightSegments, runRegex } from "./regex";
import { formatBytes } from "./result";
import { generateUuids, uuidV4, uuidV7 } from "./uuid";
import { formatYaml, validateYaml } from "./yaml";

describe("datetime", () => {
  it("detects seconds and milliseconds", () => {
    const seconds = parseTimestamp("1700000000");
    expect(seconds.ok && seconds.value.unit).toBe("seconds");
    expect(seconds.ok && seconds.value.date.toISOString()).toBe("2023-11-14T22:13:20.000Z");
    const millis = parseTimestamp("1700000000000");
    expect(millis.ok && millis.value.unit).toBe("milliseconds");
    expect(millis.ok && millis.value.date.toISOString()).toBe("2023-11-14T22:13:20.000Z");
  });

  it("parses date strings and rejects garbage", () => {
    expect(parseTimestamp("2024-03-14 09:30:00").ok).toBe(true);
    expect(parseTimestamp("2024-03-14T09:30:00Z").ok).toBe(true);
    expect(parseTimestamp("not a date").ok).toBe(false);
    expect(parseTimestamp("").ok).toBe(false);
  });

  it("formats in a given time zone", () => {
    const date = new Date("2024-03-14T09:30:00Z");
    expect(formatInZone(date, "UTC")).toBe("2024-03-14 09:30:00");
    expect(formatInZone(date, "Europe/Zurich")).toBe("2024-03-14 10:30:00");
    expect(timeZoneOffset(new Date("2024-01-15T12:00:00Z"), "Europe/Zurich")).toBe("UTC+01:00");
    expect(timeZoneOffset(new Date("2024-07-15T12:00:00Z"), "Europe/Zurich")).toBe("UTC+02:00");
  });

  it("builds conversion rows and components", () => {
    const date = new Date("2024-03-01T00:00:00Z");
    const rows = timestampRows(date);
    expect(rows.find((row) => row.label === "Unix seconds")?.value).toBe("1709251200");
    expect(rows.find((row) => row.label === "ISO 8601")?.value).toBe("2024-03-01T00:00:00.000Z");
    const parts = dateParts(date, "UTC");
    expect(parts.find((part) => part.label === "Day of year")?.value).toBe("61");
  });

  it("describes relative time", () => {
    const now = new Date("2026-01-01T12:00:00Z");
    expect(relativeTime(new Date("2026-01-01T11:00:00Z"), now)).toBe("1 hour ago");
    expect(relativeTime(new Date("2026-01-02T12:00:00Z"), now)).toBe("tomorrow");
  });
});

describe("regex", () => {
  it("returns matches, groups and named groups", () => {
    const result = runRegex("(?<user>\\w+)@(\\w+)\\.com", "gi", "a@b.com c@d.com");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.matches).toHaveLength(2);
      expect(result.value.matches[0].named.user).toBe("a");
      expect(result.value.matches[1].groups[0]).toBe("c");
      expect(result.value.matches[1].groups[1]).toBe("d");
    }
  });

  it("supports replacement previews", () => {
    const result = runRegex("(\\d+)", "g", "a1 b22", "n=$1");
    expect(result.ok && result.value.output).toBe("an=1 bn=22");
  });

  it("does not hang on empty matches", () => {
    const result = runRegex("a*", "g", "bbb");
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.matches.length).toBeLessThan(10);
  });

  it("reports invalid patterns and flags", () => {
    expect(runRegex("(", "g", "x").ok).toBe(false);
    expect(runRegex("x", "q", "x").ok).toBe(false);
    expect(runRegex("", "g", "x").ok).toBe(false);
  });

  it("reconstructs input from highlight segments", () => {
    const result = runRegex("\\d+", "g", "a12b345");
    if (!result.ok) throw new Error("expected matches");
    const segments = highlightSegments("a12b345", result.value.matches);
    expect(segments.map((segment) => segment.text).join("")).toBe("a12b345");
    expect(segments.filter((segment) => segment.match)).toHaveLength(2);
  });
});

describe("UUID", () => {
  it("generates valid v4 UUIDs", () => {
    expect(uuidV4()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it("generates time-ordered v7 UUIDs", () => {
    const uuid = uuidV7(0);
    expect(uuid.startsWith("00000000-0000-7")).toBe(true);
    expect(uuid).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("applies formatting options and caps the count", () => {
    const ids = generateUuids({ uppercase: true, braces: true, hyphens: false, count: 3 });
    expect(ids).toHaveLength(3);
    expect(ids[0]).toMatch(/^\{[0-9A-F]{32}\}$/);
    expect(generateUuids({ count: 1000 })).toHaveLength(500);
  });
});

describe("Lorem Ipsum", () => {
  it("generates the requested number of paragraphs", () => {
    const output = generateLorem({ unit: "paragraphs", count: 3 });
    expect(output.split("\n\n")).toHaveLength(3);
    expect(output.startsWith("Lorem ipsum dolor sit amet")).toBe(true);
  });

  it("generates the requested number of sentences", () => {
    const output = generateLorem({ unit: "sentences", count: 4 });
    expect(output.match(/\./g)?.length).toBe(4);
  });

  it("generates the requested number of words", () => {
    const output = generateLorem({ unit: "words", count: 12 });
    expect(output.replace(/\.$/, "").split(" ")).toHaveLength(12);
  });
});

describe("network", () => {
  it("parses URL components", () => {
    const result = parseUrl("https://user:secret@example.com:8443/a/b?x=1&y=two#frag");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toMatchObject({
        protocol: "https",
        hostname: "example.com",
        port: "8443",
        pathname: "/a/b",
        hash: "#frag",
        username: "user",
      });
      expect(result.value.params).toEqual([
        { key: "x", value: "1" },
        { key: "y", value: "two" },
      ]);
    }
  });

  it("assumes https for schemeless input and rejects invalid URLs", () => {
    const result = parseUrl("example.com/path");
    expect(result.ok && result.value.inferredScheme).toBe(true);
    expect(result.ok && result.value.protocol).toBe("https");
    expect(parseUrl("http://").ok).toBe(false);
    expect(parseUrl("").ok).toBe(false);
  });

  it("parses query strings with duplicates and decoding", () => {
    const params = parseQuery("?a=1&a=2&b=hello+world&c=%2F");
    expect(params).toHaveLength(4);
    expect(params[2]).toEqual({ key: "b", value: "hello world" });
    expect(params[3]).toEqual({ key: "c", value: "/" });
  });

  it("provides reference datasets", () => {
    expect(statusCodes().length).toBeGreaterThan(60);
    expect(mimeTypes().length).toBeGreaterThan(50);
    expect(httpHeaders().length).toBeGreaterThan(40);
    expect(searchReference(statusCodes(), "404", ["code", "name"])).toHaveLength(1);
    expect(searchReference(mimeTypes(), "image/png", ["type"])).toHaveLength(1);
  });
});

describe("YAML", () => {
  it("formats YAML with consistent indentation", () => {
    const result = formatYaml("name: devkit\ntools:\n - json\n - yaml\n");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.output).toContain("name: devkit");
      expect(result.value.output).toContain("- json");
      expect(result.value.output).toContain("- yaml");
    }
  });

  it("validates documents and reports syntax errors", () => {
    expect(validateYaml("a: 1\nb: [1, 2]").ok).toBe(true);
    const invalid = validateYaml("a: [1");
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) expect(invalid.error).toMatch(/Line \d+.*column \d+/);
  });

  it("supports multiple documents", () => {
    const result = formatYaml("---\na: 1\n---\nb: 2\n");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.documents).toBe(2);
      expect(result.value.output).toContain("---");
    }
  });
});

describe("result helpers", () => {
  it("formats byte sizes", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(2048)).toBe("2.0 KB");
    expect(formatBytes(5 * 1024 * 1024)).toBe("5.0 MB");
  });
});
