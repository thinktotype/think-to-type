export const TYPING_CONTENT_MODES = ["english", "javascript", "python", "html"] as const;

export type TypingContentMode = (typeof TYPING_CONTENT_MODES)[number];

export const ENGLISH_WORDS: readonly string[] = [
  "the", "be", "to", "of", "and", "a", "in", "that", "have", "i", "it", "for", "not", "on", "with", "he", "as", "you", "do", "at",
  "this", "but", "his", "by", "from", "they", "we", "say", "her", "she", "or", "an", "will", "my", "one", "all", "would", "there",
  "their", "what", "so", "up", "out", "if", "about", "who", "get", "which", "go", "me", "when", "make", "can", "like", "time", "no",
  "just", "him", "know", "take", "people", "into", "year", "your", "good", "some", "could", "them", "see", "other", "than", "then",
  "now", "look", "only", "come", "its", "over", "think", "also", "back", "after", "use", "two", "how", "our", "work", "first", "well",
  "way", "even", "new", "want", "because", "any", "these", "give", "day", "most", "us", "are", "is", "was", "right", "lead", "under",
  "thing", "never", "seem", "run", "person", "school", "great", "ask", "late", "keep", "interest", "small", "much", "where", "through",
];

export const JAVASCRIPT_SNIPPETS: readonly string[] = [
  "const", "let", "function", "=>", "return", "if", "else", "for", "while", "console.log();", "document.getElementById()",
  "addEventListener()", "setTimeout()", "Promise", "async", "await", "import", "export", "class", "constructor", "this",
  "Array.isArray()", "Object.keys()", "JSON.stringify()", "JSON.parse()", "map()", "filter()", "reduce()", "{}", "[]", "===",
];

export const PYTHON_SNIPPETS: readonly string[] = [
  "def", "class", "import", "from", "return", "if", "elif", "else", "for", "while", "print()", "len()", "range()", "str()",
  "int()", "float()", "list()", "dict()", "set()", "tuple()", "open()", "with", "as", "try:", "except:", "finally:",
  "True", "False", "None", "self", "lambda", "yield", "pass", "break", "continue",
];

export const HTML_SNIPPETS: readonly string[] = [
  "<div>", "</div>", "<span>", "</span>", "<a>", "</a>", "<p>", "</p>", "<h1>", "</h1>", "<img>", "<input>", "<button>",
  "</button>", "<ul>", "</ul>", "<li>", "</li>", "<form>", "</form>", "<table>", "</table>", "<tr>", "</tr>", "<td>",
  "</td>", 'class=""', 'id=""', 'href=""', 'src=""', 'alt=""', 'style=""',
];

export const WORD_SETS_BY_MODE: Record<TypingContentMode, readonly string[]> = {
  english: ENGLISH_WORDS,
  javascript: JAVASCRIPT_SNIPPETS,
  python: PYTHON_SNIPPETS,
  html: HTML_SNIPPETS,
};
