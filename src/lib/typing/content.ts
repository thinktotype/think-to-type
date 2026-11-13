const WORDS = [
  "the", "be", "to", "of", "and", "a", "in", "that", "have", "it", "for", "not", "on", "with", "you",
  "this", "but", "from", "they", "we", "say", "her", "or", "an", "will", "one", "all", "there", "what",
  "so", "up", "out", "if", "about", "who", "get", "which", "go", "when", "make", "can", "like", "time",
  "know", "take", "people", "into", "your", "good", "some", "could", "them", "see", "other", "than", "then",
  "now", "look", "only", "come", "over", "think", "also", "back", "after", "use", "how", "work", "first",
  "well", "way", "even", "new", "want", "because", "these", "give", "day", "most", "right", "under", "never",
];
const JAVASCRIPT = [
  "const", "let", "function", "=>", "return", "if", "else", "for", "while", "console.log();", "addEventListener()",
  "setTimeout()", "Promise", "async", "await", "import", "export", "class", "constructor", "this", "Array.isArray()",
  "Object.keys()", "JSON.stringify()", "JSON.parse()", "map()", "filter()", "reduce()", "{}", "[]", "===",
];
const PYTHON = [
  "def", "class", "import", "from", "return", "if", "elif", "else", "for", "while", "print()", "len()", "range()",
  "str()", "int()", "float()", "list()", "dict()", "set()", "tuple()", "open()", "with", "as", "try:", "except:",
  "finally:", "True", "False", "None", "self", "lambda", "yield", "pass", "break", "continue",
];
const HTML = [
  "<div>", "</div>", "<span>", "</span>", "<a>", "</a>", "<p>", "</p>", "<h1>", "</h1>", "<img>", "<input>",
  "<button>", "</button>", "<ul>", "</ul>", "<li>", "</li>", "<form>", "</form>", "<table>", "</table>", "<tr>",
  "</tr>", "<td>", "</td>", 'class=""', 'id=""', 'href=""', 'src=""', 'alt=""', 'style=""',
];

export type TypingContentMode = "english" | "javascript" | "python" | "html";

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
  const source = input.mode === "javascript" ? JAVASCRIPT : input.mode === "python" ? PYTHON : input.mode === "html" ? HTML : WORDS;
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
