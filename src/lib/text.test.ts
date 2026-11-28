import { describe, expect, it } from "vitest";
import {
  convertCase,
  countText,
  findReplace,
  graphemes,
  removeDuplicateLines,
  reverseText,
  sortLines,
  splitLines,
  wordFrequency,
} from "./text";

describe("countText", () => {
  it("counts characters, words, lines and paragraphs", () => {
    const stats = countText("Hello world.\n\nSecond line.");
    expect(stats.words).toBe(4);
    expect(stats.lines).toBe(3);
    expect(stats.nonEmptyLines).toBe(2);
    expect(stats.paragraphs).toBe(2);
    expect(stats.sentences).toBe(2);
    expect(stats.charactersNoSpaces).toBe(22);
    expect(stats.bytes).toBe(26);
  });

  it("does not split sentences on decimal points", () => {
    expect(countText("Pi is 3.14 and that is that.").sentences).toBe(1);
  });

  it("counts graphemes separately from code points", () => {
    expect(graphemes("e\u0301")).toHaveLength(1);
    expect(Array.from("e\u0301")).toHaveLength(2);
    expect(countText("😀").graphemes).toBe(1);
    expect(countText("😀").characters).toBe(1);
    expect(countText("😀").bytes).toBe(4);
  });

  it("returns zeroes for empty input", () => {
    const stats = countText("");
    expect(stats.words).toBe(0);
    expect(stats.lines).toBe(0);
    expect(stats.sentences).toBe(0);
    expect(stats.paragraphs).toBe(0);
  });

  it("finds frequent words case-insensitively", () => {
    expect(wordFrequency("One two two THREE three three")).toEqual([
      { word: "three", count: 3 },
      { word: "two", count: 2 },
      { word: "one", count: 1 },
    ]);
  });
});

describe("convertCase", () => {
  it("converts between coding cases", () => {
    expect(convertCase("Hello world", "snake")).toBe("hello_world");
    expect(convertCase("hello_world", "camel")).toBe("helloWorld");
    expect(convertCase("hello-world", "pascal")).toBe("HelloWorld");
    expect(convertCase("Hello World", "constant")).toBe("HELLO_WORLD");
    expect(convertCase("Hello World", "dot")).toBe("hello.world");
  });

  it("converts display cases", () => {
    expect(convertCase("hello world", "title")).toBe("Hello World");
    expect(convertCase("HELLO. WORLD.", "sentence")).toBe("Hello. World.");
    expect(convertCase("abc", "alternating")).toBe("AbC");
    expect(convertCase("aBc", "inverse")).toBe("AbC");
  });
});

describe("line utilities", () => {
  it("splits mixed line endings", () => {
    expect(splitLines("a\r\nb\rc\nd")).toEqual(["a", "b", "c", "d"]);
    expect(splitLines("")).toEqual([]);
  });

  it("removes duplicates with options", () => {
    expect(removeDuplicateLines("a\nA\na\n\nb").output).toBe("a\nA\n\nb");
    expect(removeDuplicateLines("a\nA\na\n\nb", { ignoreCase: true, removeEmpty: true }).output).toBe("a\nb");
    expect(removeDuplicateLines(" a \na", { trim: true })).toMatchObject({ kept: 1, removed: 1 });
  });

  it("sorts naturally, numerically and by length", () => {
    expect(sortLines("file10\nfile2\nfile1", { mode: "natural" }).output).toBe("file1\nfile2\nfile10");
    expect(sortLines("10\n2\n1", { mode: "numeric" }).output).toBe("1\n2\n10");
    expect(sortLines("aaa\na\nbb", { mode: "length" }).output).toBe("a\nbb\naaa");
    expect(sortLines("b\na\nb", { unique: true }).output).toBe("a\nb");
    expect(sortLines("1\n2\n3", { direction: "desc" }).output).toBe("3\n2\n1");
  });

  it("reverses characters, words and lines", () => {
    expect(reverseText("abc", "characters")).toBe("cba");
    expect(reverseText("one two three", "words")).toBe("three two one");
    expect(reverseText("a\nb\nc", "lines")).toBe("c\nb\na");
  });
});

describe("findReplace", () => {
  it("replaces literal text case-insensitively by default", () => {
    const result = findReplace("Foo foo", "foo", "bar");
    expect(result.ok && result.value).toEqual({ output: "bar bar", count: 2 });
  });

  it("supports regular expressions and capture groups", () => {
    const result = findReplace("2024-01-02", "(\\d{4})-(\\d{2})-(\\d{2})", "$3.$2.$1", { regex: true });
    expect(result.ok && result.value.output).toBe("02.01.2024");
  });

  it("matches whole words only", () => {
    const result = findReplace("cat concatenate cat", "cat", "dog", { wholeWord: true });
    expect(result.ok && result.value.output).toBe("dog concatenate dog");
  });

  it("reports invalid regular expressions", () => {
    const result = findReplace("x", "(", "y", { regex: true });
    expect(result.ok).toBe(false);
  });

  it("requires a search term", () => {
    expect(findReplace("x", "", "y").ok).toBe(false);
  });
});
