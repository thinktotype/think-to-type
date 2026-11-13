export interface AuthoritativeTypingScore {
  wpm: number;
  accuracy: number;
  correctChars: number;
  incorrectChars: number;
  missedChars: number;
  durationMs: number;
  missedKeys: string;
}

export function calculateTypingScore(input: {
  prompt: string;
  typedText: string;
  durationMs: number;
  maxDurationSeconds: number;
}): AuthoritativeTypingScore | null {
  const { prompt, typedText, durationMs, maxDurationSeconds } = input;
  if (
    prompt.length === 0 || typedText.length === 0 || typedText.length > prompt.length ||
    typedText.length > 8_000 || durationMs < 3_000 ||
    durationMs > maxDurationSeconds * 1_000 + 5_000
  ) return null;

  let correctChars = 0;
  const missedKeys: Record<string, number> = {};
  for (let i = 0; i < typedText.length; i += 1) {
    if (typedText[i] === prompt[i]) correctChars += 1;
    else {
      const expected = prompt[i];
      missedKeys[expected] = (missedKeys[expected] ?? 0) + 1;
    }
  }
  const incorrectChars = typedText.length - correctChars;
  const wpm = Math.round((correctChars * 12_000) / durationMs);
  if (wpm > 300) return null;
  return {
    wpm,
    accuracy: Math.round((correctChars / typedText.length) * 100),
    correctChars,
    incorrectChars,
    missedChars: prompt.length - typedText.length,
    durationMs,
    missedKeys: JSON.stringify(missedKeys),
  };
}
