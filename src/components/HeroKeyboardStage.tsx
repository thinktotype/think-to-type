import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";

const DEMO_PHRASES = [
  "rhythm and steady fingers always outpace rushed keystrokes.",
  "const velocity = (chars / 5) / (elapsedMs / 60000);",
  "anchor on f and j so your eyes never leave the line.",
];

const KEYBOARD_ROWS: Array<Array<{ label: string; key: string; span?: string }>> = [
  [
    { label: "Q", key: "q" },
    { label: "W", key: "w" },
    { label: "E", key: "e" },
    { label: "R", key: "r" },
    { label: "T", key: "t" },
    { label: "Y", key: "y" },
    { label: "U", key: "u" },
    { label: "I", key: "i" },
    { label: "O", key: "o" },
    { label: "P", key: "p" },
  ],
  [
    { label: "A", key: "a" },
    { label: "S", key: "s" },
    { label: "D", key: "d" },
    { label: "F", key: "f" },
    { label: "G", key: "g" },
    { label: "H", key: "h" },
    { label: "J", key: "j" },
    { label: "K", key: "k" },
    { label: "L", key: "l" },
    { label: ";", key: ";" },
  ],
  [
    { label: "Z", key: "z" },
    { label: "X", key: "x" },
    { label: "C", key: "c" },
    { label: "V", key: "v" },
    { label: "B", key: "b" },
    { label: "N", key: "n" },
    { label: "M", key: "m" },
    { label: ",", key: "," },
    { label: ".", key: "." },
    { label: "/", key: "/" },
  ],
];

function normalizeKey(char: string): string {
  const lower = char.toLowerCase();
  if (lower === ":") return ";";
  if (lower === "<") return ",";
  if (lower === ">") return ".";
  if (lower === "?") return "/";
  return lower;
}

export function HeroKeyboardStage() {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [typedCount, setTypedCount] = useState(0);
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [interactive, setInteractive] = useState(false);
  const [userTyped, setUserTyped] = useState("");
  const [userErrors, setUserErrors] = useState(0);
  const [userStartAt, setUserStartAt] = useState<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const phrase = DEMO_PHRASES[phraseIndex];

  // Smooth autonomous typing animation when visitor hasn't taken manual control.
  useEffect(() => {
    if (interactive) return;

    let timer: ReturnType<typeof setTimeout>;
    let releaseTimer: ReturnType<typeof setTimeout>;

    if (typedCount < phrase.length) {
      const char = phrase[typedCount];
      const baseDelay = char === " " ? 135 : 88;
      const jitter = ((typedCount * 37) % 45);
      timer = setTimeout(() => {
        setPressedKey(normalizeKey(char));
        setTypedCount((count) => count + 1);
        releaseTimer = setTimeout(() => setPressedKey(null), 110);
      }, baseDelay + jitter);
    } else {
      timer = setTimeout(() => {
        setTypedCount(0);
        setPhraseIndex((idx) => (idx + 1) % DEMO_PHRASES.length);
      }, 1500);
    }

    return () => {
      clearTimeout(timer);
      clearTimeout(releaseTimer);
    };
  }, [interactive, phrase, typedCount]);

  const activeProgress = interactive ? userTyped.length : typedCount;
  const upcomingChar = phrase[activeProgress] ?? "";
  const upcomingNormalized = upcomingChar ? normalizeKey(upcomingChar) : "";

  const liveWpm = useMemo(() => {
    if (!interactive) {
      return 84 + ((phraseIndex * 5 + Math.floor(typedCount / 6)) % 11);
    }
    if (!userStartAt || userTyped.length === 0) return 0;
    const elapsedMinutes = Math.max(0.02, (Date.now() - userStartAt) / 60_000);
    const correct = Math.max(0, userTyped.length - userErrors);
    return Math.round((correct / 5) / elapsedMinutes);
  }, [interactive, phraseIndex, typedCount, userErrors, userStartAt, userTyped.length]);

  const liveAccuracy = useMemo(() => {
    if (!interactive || userTyped.length === 0) return 100;
    const correct = Math.max(0, userTyped.length - userErrors);
    return Math.max(0, Math.round((correct / userTyped.length) * 100));
  }, [interactive, userErrors, userTyped.length]);

  const resetToAutoDemo = useCallback(() => {
    setInteractive(false);
    setUserTyped("");
    setUserErrors(0);
    setUserStartAt(null);
    setTypedCount(0);
    setPressedKey(null);
  }, []);

  const handleManualInput = useCallback(
    (char: string) => {
      if (!interactive) {
        setInteractive(true);
        setUserTyped("");
        setUserErrors(0);
        setUserStartAt(Date.now());
      }
      setPressedKey(normalizeKey(char));
      setTimeout(() => setPressedKey(null), 120);

      setUserTyped((prev) => {
        if (prev.length >= phrase.length) {
          setPhraseIndex((idx) => (idx + 1) % DEMO_PHRASES.length);
          setUserErrors(0);
          setUserStartAt(Date.now());
          return "";
        }
        const expected = phrase[prev.length];
        if (char !== expected) {
          setUserErrors((errs) => errs + 1);
        }
        return prev + char;
      });
    },
    [interactive, phrase],
  );

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      resetToAutoDemo();
      return;
    }
    if (event.key === "Backspace" && interactive) {
      event.preventDefault();
      setUserTyped((prev) => prev.slice(0, -1));
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return;
    event.preventDefault();
    handleManualInput(event.key);
  };

  return (
    <div
      ref={stageRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label="Interactive typing keyboard preview. Click and type to test it yourself."
      className="rounded-2xl bg-background-2 border border-border p-5 sm:p-7 outline-none focus-visible:border-primary/60 transition-colors select-none"
    >
      {/* Top Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-border">
        <div className="flex items-center gap-2.5">
          <span className="inline-block w-2 h-2 rounded-full bg-primary" />
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
            {interactive ? "Live Keyboard Input" : "Keystroke Preview"}
          </span>
        </div>

        <div className="flex items-center gap-5 font-mono text-xs tabular-nums">
          <div>
            <span className="text-muted mr-1.5">WPM</span>
            <span className="text-foreground font-semibold">{liveWpm}</span>
          </div>
          <div>
            <span className="text-muted mr-1.5">ACC</span>
            <span className="text-info font-semibold">{liveAccuracy}%</span>
          </div>
          {interactive && (
            <button
              type="button"
              onClick={resetToAutoDemo}
              className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-foreground transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              Auto
            </button>
          )}
        </div>
      </div>

      {/* Live Prompt Line */}
      <div className="rounded-xl bg-background/70 border border-border-2 px-4 py-4 mb-5 min-h-[78px] flex items-center">
        <p className="font-mono text-sm sm:text-base leading-relaxed tracking-wide break-words">
          {phrase.split("").map((char, index) => {
            const isTyped = index < activeProgress;
            const isCurrent = index === activeProgress;
            const isWrong = interactive && isTyped && userTyped[index] !== char;

            return (
              <span
                key={index}
                className={
                  isWrong
                    ? "text-destructive bg-destructive/15 rounded-xs"
                    : isTyped
                      ? "text-foreground"
                      : isCurrent
                        ? "text-foreground border-b-2 border-primary bg-primary/15"
                        : "text-muted/45"
                }
              >
                {char}
              </span>
            );
          })}
        </p>
      </div>

      {/* Sculpted 60% Keycap Deck */}
      <div className="rounded-xl bg-[#0B0C0F] border border-border-2 p-3 sm:p-4 flex flex-col items-center gap-1.5">
        {KEYBOARD_ROWS.map((row, rowIndex) => (
          <div
            key={rowIndex}
            className="flex justify-center gap-1 sm:gap-1.5 w-full"
            style={{ paddingLeft: rowIndex === 1 ? "0.75rem" : rowIndex === 2 ? "1.5rem" : "0" }}
          >
            {row.map((item) => {
              const isDepressed = pressedKey === item.key;
              const isNext = upcomingNormalized === item.key;
              const isHome = item.key === "f" || item.key === "j";

              return (
                <button
                  key={item.key}
                  type="button"
                  tabIndex={-1}
                  onClick={() => {
                    stageRef.current?.focus();
                    handleManualInput(item.key);
                  }}
                  className={`relative h-9 sm:h-10 flex-1 max-w-[40px] rounded-lg font-mono text-[11px] sm:text-xs font-medium flex flex-col items-center justify-center transition-all duration-75 cursor-pointer ${
                    isDepressed
                      ? "translate-y-[2px] border border-primary bg-primary text-[#0E0F12] font-semibold"
                      : isNext
                        ? "border border-primary/70 border-b-[3px] border-b-primary bg-surface-2 text-foreground"
                        : "border border-border border-b-[3px] border-b-black/70 bg-surface text-muted hover:text-foreground hover:bg-surface-2"
                  }`}
                >
                  <span>{item.label}</span>
                  {isHome && (
                    <span
                      className={`w-2.5 h-[2px] rounded-full mt-0.5 ${
                        isDepressed ? "bg-[#0E0F12]/70" : "bg-primary/80"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        ))}

        {/* Tactile Spacebar */}
        <div className="flex justify-center w-full mt-0.5">
          <button
            type="button"
            tabIndex={-1}
            onClick={() => {
              stageRef.current?.focus();
              handleManualInput(" ");
            }}
            className={`h-9 sm:h-10 w-44 sm:w-56 rounded-lg font-mono text-[10px] tracking-[0.2em] uppercase flex items-center justify-center transition-all duration-75 cursor-pointer ${
              pressedKey === " "
                ? "translate-y-[2px] border border-primary bg-primary text-[#0E0F12] font-semibold"
                : upcomingNormalized === " "
                  ? "border border-primary/70 border-b-[3px] border-b-primary bg-surface-2 text-foreground"
                  : "border border-border border-b-[3px] border-b-black/70 bg-surface text-muted hover:text-foreground hover:bg-surface-2"
            }`}
          >
            Space
          </button>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-muted">
        <span>Click the deck or tap keys to test live response</span>
        <span className="hidden sm:inline">Esc to reset</span>
      </div>
    </div>
  );
}
