export type LoremUnit = "paragraphs" | "sentences" | "words";

export interface LoremOptions {
  unit: LoremUnit;
  count: number;
  startWithLorem?: boolean;
}

const WORDS =
  "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum".split(
    " ",
  );

const OPENING = "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";

function pick(random: () => number, minimum: number, maximum: number): number {
  return minimum + Math.floor(random() * (maximum - minimum + 1));
}

function sentence(random: () => number): string {
  const length = pick(random, 6, 14);
  const words: string[] = [];
  for (let index = 0; index < length; index += 1) {
    words.push(WORDS[Math.floor(random() * WORDS.length)]);
  }
  const text = words.join(" ");
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
}

function paragraph(random: () => number, includeOpening: boolean): string {
  const sentences: string[] = [];
  if (includeOpening) sentences.push(OPENING);
  const total = pick(random, 3, 6);
  while (sentences.length < total) sentences.push(sentence(random));
  return sentences.join(" ");
}

export function generateLorem(
  options: LoremOptions,
  random: () => number = Math.random,
): string {
  const count = Math.min(Math.max(Math.floor(options.count) || 1, 1), 200);
  const start = options.startWithLorem ?? true;
  switch (options.unit) {
    case "words": {
      const words: string[] = [];
      if (start) words.push("lorem", "ipsum");
      while (words.length < count) words.push(WORDS[Math.floor(random() * WORDS.length)]);
      const sliced = words.slice(0, Math.max(count, start ? 2 : 1));
      const text = sliced.join(" ");
      return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
    }
    case "sentences": {
      const sentences: string[] = [];
      if (start) sentences.push(OPENING);
      while (sentences.length < count) sentences.push(sentence(random));
      return sentences.slice(0, Math.max(count, 1)).join(" ");
    }
    case "paragraphs":
    default: {
      const paragraphs: string[] = [];
      for (let index = 0; index < count; index += 1) {
        paragraphs.push(paragraph(random, start && index === 0));
      }
      return paragraphs.join("\n\n");
    }
  }
}
