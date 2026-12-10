import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { AlertCircle, RotateCcw } from "lucide-react";
import {
  TYPING_CONTENT_MODES,
  WORD_SETS_BY_MODE,
  type TypingContentMode,
} from "@/content/word-sets";
import { StarburstMark } from "@/components/TactileMotifs";

const generatePracticeText = (
  wordCount: number,
  includePunctuation: boolean,
  includeNumbers: boolean,
  mode: TypingContentMode,
) => {
  const result: string[] = [];
  const puncMarks = [",", ".", "?", "!", ";", ":", '"', "'"];
  const sourceArray = WORD_SETS_BY_MODE[mode];

  for (let i = 0; i < wordCount; i++) {
    let word = sourceArray[Math.floor(Math.random() * sourceArray.length)];

    if (includeNumbers && Math.random() < 0.15 && mode === "english") {
      word = Math.floor(Math.random() * 1000).toString();
    } else {
      if (includePunctuation && mode === "english") {
        if (Math.random() < 0.2) {
          word = word.charAt(0).toUpperCase() + word.slice(1);
        }
        if (Math.random() < 0.15) {
          const mark = puncMarks[Math.floor(Math.random() * puncMarks.length)];
          if (mark === '"' || mark === "'") {
            word = `${mark}${word}${mark}`;
          } else {
            word = `${word}${mark}`;
          }
        }
      }
    }
    result.push(word);
  }
  return result.join(" ");
};

export function PracticePage() {
  const navigate = useNavigate();
  const [timerSetting, setTimerSetting] = useState<string>("60");
  const [customTime, setCustomTime] = useState<number>(60);
  const [includePunctuation, setIncludePunctuation] = useState<boolean>(false);
  const [includeNumbers, setIncludeNumbers] = useState<boolean>(false);
  const [wordMode, setWordMode] = useState<TypingContentMode>("english");
  
  const difficulty = wordMode !== "english" ? wordMode : (includePunctuation && includeNumbers) ? "hard" : (includePunctuation || includeNumbers) ? "medium" : "easy";
  
  const [text, setText] = useState<string>("");
  const [, setChallengeId] = useState<string | null>(null);
  const [challengeError, setChallengeError] = useState("");
  const [inputState, setInputState] = useState<{ typed: string; errors: number[] }>({ typed: "", errors: [] });
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  
  const [wpm, setWpm] = useState<number>(0);
  const [accuracy, setAccuracy] = useState<number>(100);
  const [capsLockOn, setCapsLockOn] = useState<boolean>(false);
  
  const missedKeysRef = useRef<Record<string, number>>({});
  const challengeIdRef = useRef<string | null>(null);
  const challengeSequenceRef = useRef(0);
  const challengeStartedRef = useRef(false);
  const challengeStartPendingRef = useRef(false);
  const pendingChallengeKeysRef = useRef<string[]>([]);
  const typingStartedRef = useRef(false);
  const finishGuardRef = useRef(false);
  
  const typingAreaRef = useRef<HTMLDivElement>(null);

  const getRandomText = useCallback((wordCount: number = 50) => {
    return generatePracticeText(wordCount, includePunctuation, includeNumbers, wordMode);
  }, [includePunctuation, includeNumbers, wordMode]);

  const initPractice = useCallback(() => {
    const initialTime = Math.max(15, Math.min(120, timerSetting === "custom" ? customTime : parseInt(timerSetting)));
    setTimeLeft(initialTime);
    setText(getRandomText());
    const sequence = ++challengeSequenceRef.current;
    challengeIdRef.current = null;
    setChallengeId(null);
    setChallengeError("");
    challengeStartedRef.current = false;
    challengeStartPendingRef.current = false;
    pendingChallengeKeysRef.current = [];
    typingStartedRef.current = false;
    finishGuardRef.current = false;
    setInputState({ typed: "", errors: [] });
    setIsTyping(false);
    setStartTime(null);
    setWpm(0);
    setAccuracy(100);
    missedKeysRef.current = {};
    if (typingAreaRef.current) typingAreaRef.current.focus();

    void fetch("/api/typing/challenges", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: wordMode,
        durationSeconds: initialTime,
        punctuation: wordMode === "english" && includePunctuation,
        numbers: wordMode === "english" && includeNumbers,
      }),
    }).then(async (response) => {
      if (!response.ok) return null;
      return await response.json() as { id?: string; prompt?: string };
    }).then((issued) => {
      if (
        sequence !== challengeSequenceRef.current || typingStartedRef.current ||
        !issued || typeof issued.id !== "string" || typeof issued.prompt !== "string"
      ) return;
      challengeIdRef.current = issued.id;
      setChallengeId(issued.id);
      setText(issued.prompt);
    }).catch(() => undefined);
  }, [getRandomText, timerSetting, customTime, wordMode, includePunctuation, includeNumbers]);

  useEffect(() => {
    initPractice();
  }, [initPractice]);

  const inputStateRef = useRef(inputState);
  useEffect(() => { inputStateRef.current = inputState; }, [inputState]);

  const wpmHistoryRef = useRef<number[]>([]);
  const rawHistoryRef = useRef<number[]>([]);
  const errorHistoryRef = useRef<number[]>([]);
  const lastErrorCountRef = useRef<number>(0);

  const startTimeRef = useRef(startTime);
  useEffect(() => { startTimeRef.current = startTime; }, [startTime]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isTyping) {
      interval = setInterval(() => {
        setTimeLeft((prev) => Math.max(0, prev - 1));
        
        // update stats
        if (startTimeRef.current) {
          const timeElapsedMin = (Date.now() - startTimeRef.current) / 60000;
          const correctChars = Math.max(0, inputStateRef.current.typed.length - inputStateRef.current.errors.length);
          const currentWpm = Math.round((correctChars / 5) / timeElapsedMin) || 0;
          const currentRaw = Math.round((inputStateRef.current.typed.length / 5) / timeElapsedMin) || 0;
          
          const currentErrors = inputStateRef.current.errors.length;
          const errorsThisSec = Math.max(0, currentErrors - lastErrorCountRef.current);
          lastErrorCountRef.current = currentErrors;

          setWpm(currentWpm);
          wpmHistoryRef.current.push(currentWpm);
          rawHistoryRef.current.push(currentRaw);
          errorHistoryRef.current.push(errorsThisSec);
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTyping]);

  useEffect(() => {
    if (isTyping && timeLeft === 0) {
      finishPractice();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, isTyping]);

  // Global auto-focus
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in form elements
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      
      // Ignore modifier keys and special keys
      if (e.ctrlKey || e.altKey || e.metaKey || e.key.length > 1) {
        return;
      }
      
      // Focus typing area
      if (document.activeElement !== typingAreaRef.current) {
        typingAreaRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleGlobalKeyDown);
    return () => document.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  const finishPractice = () => {
    if (finishGuardRef.current) return;
    finishGuardRef.current = true;
    setIsTyping(false);
    const timeElapsedSec = timerSetting === "custom" ? customTime - timeLeft : parseInt(timerSetting) - timeLeft;
    const timeElapsedMin = Math.max(0.01, timeElapsedSec / 60);
    const typedCount = inputStateRef.current.typed.length;
    const errorCount = inputStateRef.current.errors.length;
    const correctChars = Math.max(0, typedCount - errorCount);
    const finalWpm = Math.round((correctChars / 5) / timeElapsedMin);
    const rawSpeed = Math.round((typedCount / 5) / timeElapsedMin);
    const finalAcc = typedCount > 0 ? Math.round((correctChars / typedCount) * 100) : 100;
    const wordsTyped = Math.round(typedCount / 5);

    const history = wpmHistoryRef.current.length > 0 ? wpmHistoryRef.current : [finalWpm];
    const avgWpm = history.reduce((a, b) => a + b, 0) / history.length;
    const variance = history.reduce((a, b) => a + Math.pow(b - avgWpm, 2), 0) / history.length;
    const stdDev = Math.sqrt(variance);
    const consistency = Math.max(0, Math.min(100, Math.round(100 - (stdDev / (avgWpm || 1)) * 50)));

    localStorage.setItem("typingResults", JSON.stringify({
      wpm: finalWpm,
      accuracy: finalAcc,
      consistency,
      rawSpeed,
      timeTaken: timeElapsedSec,
      charsTyped: typedCount,
      wordsTyped,
      correctChars,
      incorrectChars: errorCount,
      wpmHistory: history,
      rawHistory: rawHistoryRef.current,
      errorHistory: errorHistoryRef.current,
      missedKeys: missedKeysRef.current,
      typedText: inputStateRef.current.typed,
      challengeId: challengeIdRef.current,
      idempotencyKey: challengeIdRef.current ? crypto.randomUUID() : null,
      difficulty,
      completedAt: new Date().toISOString(),
    }));
    navigate("/results");
  };

  const recordCharacter = (character: string) => {
    const previous = inputStateRef.current;
    const currentIndex = previous.typed.length;
    if (currentIndex >= text.length) return;
    const isError = character !== text[currentIndex];
    if (isError) {
      const targetChar = text[currentIndex];
      missedKeysRef.current[targetChar] = (missedKeysRef.current[targetChar] || 0) + 1;
    }
    const next = {
      typed: previous.typed + character,
      errors: isError ? [...previous.errors, currentIndex] : previous.errors,
    };
    inputStateRef.current = next;
    setInputState(next);
    const totalTyped = currentIndex + 1;
    const correctTyped = totalTyped - next.errors.length;
    setAccuracy(Math.round((correctTyped / totalTyped) * 100));
    if (!challengeIdRef.current && currentIndex + 1 >= text.length - 10) {
      setText((previousText) => previousText + " " + getRandomText());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.getModifierState("CapsLock")) setCapsLockOn(true);
    else setCapsLockOn(false);

    if (e.key === "Escape") {
      initPractice();
      return;
    }

    if (e.ctrlKey || e.altKey || e.metaKey) return;
    
    if (e.key === "Backspace") {
      if (difficulty === "hard") return; // Hard mode: no backspace
      const previous = inputStateRef.current;
      const next = {
        typed: previous.typed.slice(0, -1),
        errors: previous.errors.filter((idx) => idx < previous.typed.length - 1),
      };
      inputStateRef.current = next;
      setInputState(next);
      return;
    }

    if (e.key.length !== 1) return;

    e.preventDefault();
    if (challengeIdRef.current && !challengeStartedRef.current) {
      pendingChallengeKeysRef.current.push(e.key);
      if (challengeStartPendingRef.current) return;
      challengeStartPendingRef.current = true;
      const requestSequence = challengeSequenceRef.current;
      const currentChallengeId = challengeIdRef.current;
      void fetch(`/api/typing/challenges/${encodeURIComponent(currentChallengeId)}/start`, { method: "POST" })
        .then((response) => {
          if (!response.ok) throw new Error("challenge_start_failed");
          if (requestSequence !== challengeSequenceRef.current) return;
          challengeStartedRef.current = true;
          typingStartedRef.current = true;
          const localStart = Date.now();
          startTimeRef.current = localStart;
          setStartTime(localStart);
          setIsTyping(true);
          const queuedKeys = pendingChallengeKeysRef.current.splice(0);
          for (const queuedKey of queuedKeys) recordCharacter(queuedKey);
          setChallengeError("");
        })
        .catch(() => {
          if (requestSequence !== challengeSequenceRef.current) return;
          pendingChallengeKeysRef.current = [];
          setChallengeError("Could not start the verified practice. Press Escape to reset and try again.");
        })
        .finally(() => {
          if (requestSequence === challengeSequenceRef.current) challengeStartPendingRef.current = false;
        });
      return;
    }

    if (!isTyping) {
      typingStartedRef.current = true;
      setIsTyping(true);
      const localStart = Date.now();
      startTimeRef.current = localStart;
      setStartTime(localStart);
    }
    recordCharacter(e.key);
  };

  return (
    <div className="bg-[var(--page-bg)] text-[var(--page-ink)] min-h-full py-10 md:py-16 px-6 md:px-12">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-[#FF6B2B] font-bold mb-2">
              <StarburstMark className="w-4 h-4 text-[#FF6B2B]" />
              Timed Speed Test
            </div>
            <h1 className="text-4xl md:text-5xl font-bold uppercase tracking-tight">Typing Practice</h1>
          </div>

          {/* Tilted Tactile Telemetry Tickets */}
          <div className="flex items-stretch gap-3 font-mono tabular-nums">
            <motion.div
              whileHover={{ rotate: 0, y: -3 }}
              className="rounded-2xl bg-[var(--elevated-obsidian)] border border-[var(--elevated-obsidian-border)] text-[#F6EDD6] px-5 py-3.5 rotate-[-2deg] shadow-lg flex flex-col items-center"
            >
              <span className="text-[10px] uppercase tracking-widest text-[#EAE0C4]/70 mb-0.5">WPM</span>
              <span className="text-2xl font-bold text-[#FF6B2B]">{wpm}</span>
            </motion.div>
            <div className="rounded-2xl bg-[var(--card-surface)] border border-[var(--page-border)] text-[var(--page-ink)] px-5 py-3.5 shadow-md flex flex-col items-center">
              <span className="text-[10px] uppercase tracking-widest text-[var(--page-ink-muted)] mb-0.5">ACC</span>
              <span className="text-2xl font-bold">{accuracy}%</span>
            </div>
            <motion.div
              whileHover={{ rotate: 0, y: -3 }}
              className="rounded-2xl bg-[#F4D35E] text-[#171510] px-5 py-3.5 rotate-[2deg] shadow-lg flex flex-col items-center"
            >
              <span className="text-[10px] uppercase tracking-widest text-[#171510]/70 mb-0.5">TIME</span>
              <span className="text-2xl font-bold">{timeLeft}s</span>
            </motion.div>
          </div>
        </div>

        {/* Controls Bar */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-8 font-mono text-xs bg-[var(--elevated-obsidian)] border border-[var(--elevated-obsidian-border)] text-[#F6EDD6] p-2.5 rounded-2xl w-fit max-w-full mx-auto shadow-lg">
          {/* Content Mode */}
          <div className="flex flex-wrap items-center gap-1 bg-black/35 rounded-xl p-1">
            {TYPING_CONTENT_MODES.map((mode) => {
              const active = wordMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setWordMode(mode)}
                  className={`relative px-3.5 py-1.5 rounded-lg capitalize transition-colors cursor-pointer ${
                    active ? "text-[#171510] font-bold" : "text-[#EAE0C4]/75 hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="practice-mode-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-[#FF6B2B]"
                    />
                  )}
                  <span className="relative z-10">{mode}</span>
                </button>
              );
            })}
          </div>

          <div className="w-px h-6 bg-white/15 hidden sm:block" />

          {/* Modifiers */}
          <div className="flex items-center gap-1 bg-black/35 rounded-xl p-1">
            <button
              type="button"
              onClick={() => setIncludePunctuation(!includePunctuation)}
              disabled={wordMode !== "english"}
              className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
                includePunctuation
                  ? "bg-[#F4D35E] text-[#171510] font-bold"
                  : "text-[#EAE0C4]/75 hover:text-white"
              } ${wordMode !== "english" ? "opacity-40 cursor-not-allowed" : ""}`}
            >
              <span>@</span> punctuation
            </button>
            <button
              type="button"
              onClick={() => setIncludeNumbers(!includeNumbers)}
              disabled={wordMode !== "english"}
              className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
                includeNumbers
                  ? "bg-[#F4D35E] text-[#171510] font-bold"
                  : "text-[#EAE0C4]/75 hover:text-white"
              } ${wordMode !== "english" ? "opacity-40 cursor-not-allowed" : ""}`}
            >
              <span>#</span> numbers
            </button>
          </div>

          <div className="w-px h-6 bg-white/15 hidden sm:block" />

          {/* Duration */}
          <div className="flex flex-wrap items-center gap-1 bg-black/35 rounded-xl p-1">
            {[15, 30, 60, 120].map((t) => {
              const active = timerSetting === t.toString();
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTimerSetting(t.toString())}
                  className={`relative px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    active ? "text-[#171510] font-bold" : "text-[#EAE0C4]/75 hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="practice-timer-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-[#F6EDD6]"
                    />
                  )}
                  <span className="relative z-10">{t}s</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setTimerSetting("custom")}
              className={`relative px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                timerSetting === "custom" ? "text-[#171510] font-bold" : "text-[#EAE0C4]/75 hover:text-white"
              }`}
            >
              {timerSetting === "custom" && (
                <motion.span
                  layoutId="practice-timer-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-lg bg-[#F6EDD6]"
                />
              )}
              <span className="relative z-10">custom</span>
            </button>
          </div>

          {timerSetting === "custom" && (
            <input
              type="number"
              value={customTime}
              min={15}
              max={120}
              aria-label="Custom timer seconds"
              onChange={(e) => setCustomTime(Math.max(15, Math.min(120, parseInt(e.target.value) || 60)))}
              className="bg-white/10 border border-white/20 px-3 py-1.5 outline-none focus:border-[#FF6B2B] w-20 text-center rounded-xl text-[#F6EDD6]"
            />
          )}
        </div>

        {capsLockOn && (
          <div className="mb-4 rounded-2xl flex items-center gap-2 text-[#171510] border border-[#171510]/20 bg-[#F4D35E] px-4 py-3 font-mono text-xs font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0" /> Caps Lock is on
          </div>
        )}
        {challengeError ? (
          <p role="alert" className="mb-4 font-mono text-xs text-red-700 dark:text-red-400 font-semibold">
            {challengeError}
          </p>
        ) : null}

        {/* Obsidian Typing Deck */}
        <div
          ref={typingAreaRef}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          className="relative min-h-[290px] rounded-3xl bg-[var(--elevated-obsidian)] border border-[var(--elevated-obsidian-border)] p-7 sm:p-10 text-xl md:text-2xl leading-relaxed font-mono outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B2B] cursor-text selection:bg-transparent shadow-[0_26px_55px_-22px_rgba(0,0,0,0.65)] transition-all"
        >
          <div className="relative z-10 break-words" style={{ wordBreak: "break-word" }}>
            {text.split("").map((char, index) => {
              let colorClass = "text-[#9196A1]/50";
              let isCurrent = false;

              if (index < inputState.typed.length) {
                colorClass = inputState.errors.includes(index)
                  ? "text-[#F87171] bg-[#F87171]/20 rounded-xs"
                  : "text-[#F6EDD6]";
              } else if (index === inputState.typed.length) {
                isCurrent = true;
                colorClass = "text-[#FFFDF7]";
              }

              return (
                <span key={index} className="relative">
                  {isCurrent && (
                    <span className="absolute left-0 bottom-0 w-full h-[2.5px] bg-[#FF6B2B]" />
                  )}
                  <span className={colorClass}>{char}</span>
                </span>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap justify-between items-center gap-4 text-[var(--page-ink-muted)] font-mono text-xs">
          <span>Click the typing deck or begin pressing keys to start</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={initPractice}
              className="inline-flex items-center gap-1.5 text-[var(--page-ink)] hover:text-[#FF6B2B] font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Restart
            </button>
            <span>
              <kbd className="px-2 py-0.5 rounded-md bg-[var(--elevated-obsidian)] border border-[var(--elevated-obsidian-border)] text-[#F6EDD6]">Esc</kbd> to reset
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
