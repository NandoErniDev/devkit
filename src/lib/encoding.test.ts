import { describe, expect, it } from "vitest";
import {
  decodeBase64,
  decodeHex,
  decodeHtmlEntities,
  decodeUrl,
  encodeBase64,
  encodeHex,
  encodeHtmlEntities,
  encodeUrl,
  inspectUnicode,
} from "./encoding";

describe("Base64", () => {
  it("round-trips unicode text", () => {
    const encoded = encodeBase64("Grüezi 😀");
    const decoded = decodeBase64(encoded);
    expect(decoded.ok && decoded.value).toBe("Grüezi 😀");
  });

  it("supports URL-safe output", () => {
    const encoded = encodeBase64("??>>", true);
    expect(encoded).not.toMatch(/[+/=]/);
    const decoded = decodeBase64(encoded);
    expect(decoded.ok && decoded.value).toBe("??>>");
  });

  it("strips data URL prefixes and whitespace", () => {
    const decoded = decodeBase64("data:text/plain;base64,SGVs bG8=");
    expect(decoded.ok && decoded.value).toBe("Hello");
  });

  it("rejects invalid input", () => {
    expect(decodeBase64("!!!!").ok).toBe(false);
    expect(decodeBase64("/w==").ok).toBe(false);
  });
});

describe("URL encoding", () => {
  it("encodes components and full URIs differently", () => {
    const component = encodeUrl("a b/c", "component");
    expect(component.ok && component.value).toBe("a%20b%2Fc");
    const uri = encodeUrl("https://example.com/a b", "uri");
    expect(uri.ok && uri.value).toBe("https://example.com/a%20b");
  });

  it("decodes and reports malformed input", () => {
    const decoded = decodeUrl("hello%20world");
    expect(decoded.ok && decoded.value).toBe("hello world");
    expect(decodeUrl("%E0%A4%A").ok).toBe(false);
  });
});

describe("HTML entities", () => {
  it("encodes special characters", () => {
    expect(encodeHtmlEntities('<a href="x">Tom & Jerry</a>')).toBe(
      "&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&lt;/a&gt;",
    );
  });

  it("encodes non-ASCII as hex references", () => {
    expect(encodeHtmlEntities("café", { nonAscii: true })).toBe("caf&#xE9;");
  });

  it("decodes named, decimal and hex entities", () => {
    expect(decodeHtmlEntities("&lt;p&gt;Hi&nbsp;&#65;&#x42;&lt;/p&gt;")).toBe("<p>Hi\u00a0AB</p>");
    expect(decodeHtmlEntities("&unknown;")).toBe("&unknown;");
  });
});

describe("hex", () => {
  it("round-trips with separators", () => {
    expect(encodeHex("Hi")).toBe("48 69");
    expect(encodeHex("Hi", "0x")).toBe("0x48 0x69");
    const spaced = decodeHex("48 69");
    expect(spaced.ok && spaced.value).toBe("Hi");
    const escaped = decodeHex("\\x48\\x69");
    expect(escaped.ok && escaped.value).toBe("Hi");
  });

  it("rejects odd or non-hex input", () => {
    expect(decodeHex("4").ok).toBe(false);
    expect(decodeHex("zz").ok).toBe(false);
  });
});

describe("Unicode inspector", () => {
  it("reports code points, UTF-8 and UTF-16", () => {
    const entries = inspectUnicode("A😀");
    expect(entries).toHaveLength(2);
    expect(entries[0]).toMatchObject({ codePoint: 65, hex: "U+0041", utf8: "41", category: "Uppercase letter" });
    expect(entries[1]).toMatchObject({ codePoint: 0x1f600, utf8: "F0 9F 98 80", utf16: "D83D DE00" });
  });

  it("categorises whitespace and punctuation", () => {
    const entries = inspectUnicode(" !");
    expect(entries[0].category).toBe("Space separator");
    expect(entries[1].category).toBe("Other punctuation");
  });
});
