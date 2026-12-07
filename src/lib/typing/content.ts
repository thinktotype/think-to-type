import { WORD_SETS_BY_MODE, type TypingContentMode } from "@/content/word-sets";

export type { TypingContentMode } from "@/content/word-sets";

function randomIndex(max: number): number {
  const sample = new Uint32Array(1);
  crypto.getRandomValues(sample);
  return sample[0] % max;
}

export function createTypingPrompt(input: {
  mode: TypingContentMode;
  durationSeconds: number;
  punctuation?: boolean;
  numbers?: boolean;
}): string {
  const source = WORD_SETS_BY_MODE[input.mode];
  const targetLength = Math.min(3_200, input.durationSeconds * 25 + 100);
  const words: string[] = [];
  let length = 0;
  while (length < targetLength) {
    let word = source[randomIndex(source.length)];
    if (input.mode === "english") {
      if (input.numbers && randomIndex(100) < 15) word = String(randomIndex(1000));
      else if (input.punctuation) {
        if (randomIndex(100) < 15) word = word[0].toUpperCase() + word.slice(1);
        if (randomIndex(100) < 15) word += [",", ".", "?", "!", ";", ":"][randomIndex(6)];
      }
    }
    words.push(word);
    length += word.length + (words.length > 1 ? 1 : 0);
  }
  return words.join(" ");
}
