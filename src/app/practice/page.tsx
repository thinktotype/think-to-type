"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, RotateCcw } from "lucide-react";

const commonWords = [
  "the", "be", "to", "of", "and", "a", "in", "that", "have", "i", "it", "for", "not", "on", "with", "he", "as", "you", "do", "at", 
  "this", "but", "his", "by", "from", "they", "we", "say", "her", "she", "or", "an", "will", "my", "one", "all", "would", "there", 
  "their", "what", "so", "up", "out", "if", "about", "who", "get", "which", "go", "me", "when", "make", "can", "like", "time", "no", 
  "just", "him", "know", "take", "people", "into", "year", "your", "good", "some", "could", "them", "see", "other", "than", "then", 
  "now", "look", "only", "come", "its", "over", "think", "also", "back", "after", "use", "two", "how", "our", "work", "first", "well", 
  "way", "even", "new", "want", "because", "any", "these", "give", "day", "most", "us", "are", "is", "was", "right", "lead", "under", 
  "thing", "never", "seem", "run", "person", "school", "great", "ask", "late", "keep", "interest", "small", "much", "where", "through"
];

const jsSnippets = [
  "const", "let", "function", "=>", "return", "if", "else", "for", "while", "console.log();", "document.getElementById()", 
  "addEventListener()", "setTimeout()", "Promise", "async", "await", "import", "export", "class", "constructor", "this", 
  "Array.isArray()", "Object.keys()", "JSON.stringify()", "JSON.parse()", "map()", "filter()", "reduce()", "{}", "[]", "==="
];

const pythonSnippets = [
  "def", "class", "import", "from", "return", "if", "elif", "else", "for", "while", "print()", "len()", "range()", "str()", 
  "int()", "float()", "list()", "dict()", "set()", "tuple()", "open()", "with", "as", "try:", "except:", "finally:", 
  "True", "False", "None", "self", "lambda", "yield", "pass", "break", "continue"
];

const htmlSnippets = [
  "<div>", "</div>", "<span>", "</span>", "<a>", "</a>", "<p>", "</p>", "<h1>", "</h1>", "<img>", "<input>", "<button>", 
  "</button>", "<ul>", "</ul>", "<li>", "</li>", "<form>", "</form>", "<table>", "</table>", "<tr>", "</tr>", "<td>", 
  "</td>", "class=\"\"", "id=\"\"", "href=\"\"", "src=\"\"", "alt=\"\"", "style=\"\""
];

const generatePracticeText = (wordCount: number, includePunctuation: boolean, includeNumbers: boolean, mode: string) => {
  const result: string[] = [];
  const puncMarks = [",", ".", "?", "!", ";", ":", '"', "'"];
  
  let sourceArray = commonWords;
  if (mode === "javascript") sourceArray = jsSnippets;
  if (mode === "python") sourceArray = pythonSnippets;
  if (mode === "html") sourceArray = htmlSnippets;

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

export default function PracticePage() {
  const router = useRouter();
  const [timerSetting, setTimerSetting] = useState<string>("60");
  const [customTime, setCustomTime] = useState<number>(60);
  const [includePunctuation, setIncludePunctuation] = useState<boolean>(false);
  const [includeNumbers, setIncludeNumbers] = useState<boolean>(false);
  const [wordMode, setWordMode] = useState<string>("english");
  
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
    let interval: NodeJS.Timeout;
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
    router.push("/results");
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
    <div className="container mx-auto px-6 py-12 md:py-24 max-w-5xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-[1px] bg-primary" />
            <span className="font-mono text-[10px] tracking-widest text-muted uppercase">Terminal // 01</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-medium tracking-tight uppercase">Typing Practice</h1>
        </div>

        <div className="flex gap-8 font-mono border border-border bg-background-2 p-4">
          <div className="flex flex-col items-center">
            <span className="text-[10px] tracking-widest text-muted mb-1">WPM</span>
            <span className="text-2xl text-primary">{wpm}</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-[10px] tracking-widest text-muted mb-1">ACC</span>
            <span className="text-2xl text-primary">{accuracy}%</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-[10px] tracking-widest text-muted mb-1">TIME</span>
            <span className="text-2xl text-primary">{timeLeft}s</span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-6 mb-12 font-mono text-xs uppercase tracking-widest bg-background-2 border border-border p-3 rounded-lg w-max mx-auto shadow-sm">
        
        {/* Word Mode / Languages */}
        <div className="flex items-center gap-1 bg-background border border-border/50 rounded-md p-1">
          <div className="flex items-center gap-1.5 px-3 py-1.5 text-primary">
            <span>&lt;/&gt;</span> mode
          </div>
          {["english", "javascript", "python", "html"].map((mode) => (
            <button
              key={mode}
              onClick={() => setWordMode(mode)}
              className={`px-3 py-1.5 rounded-sm transition-all ${wordMode === mode ? 'bg-primary/20 text-primary' : 'text-muted hover:text-foreground'}`}
            >
              {mode}
            </button>
          ))}
        </div>

        {/* Separator */}
        <div className="w-[1px] h-6 bg-border/80 hidden sm:block" />

        {/* Modifiers */}
        <div className="flex items-center gap-1 bg-background border border-border/50 rounded-md p-1">
          <button 
            onClick={() => setIncludePunctuation(!includePunctuation)}
            disabled={wordMode !== "english"}
            className={`px-3 py-1.5 rounded-sm transition-all flex items-center gap-1.5 ${includePunctuation ? 'bg-primary/20 text-primary' : 'text-muted hover:text-foreground'} ${wordMode !== "english" && 'opacity-50 cursor-not-allowed'}`}
          >
            <span>@</span> punctuation
          </button>
          <button 
            onClick={() => setIncludeNumbers(!includeNumbers)}
            disabled={wordMode !== "english"}
            className={`px-3 py-1.5 rounded-sm transition-all flex items-center gap-1.5 ${includeNumbers ? 'bg-primary/20 text-primary' : 'text-muted hover:text-foreground'} ${wordMode !== "english" && 'opacity-50 cursor-not-allowed'}`}
          >
            <span>#</span> numbers
          </button>
        </div>

        {/* Separator */}
        <div className="w-[1px] h-6 bg-border/80 hidden sm:block" />

        {/* Time settings */}
        <div className="flex items-center gap-1 bg-background border border-border/50 rounded-md p-1">
          <div className="flex items-center gap-1.5 px-3 py-1.5 text-primary">
            <span>⏱</span> time
          </div>
          {[15, 30, 60, 120].map((t) => (
            <button
              key={t}
              onClick={() => setTimerSetting(t.toString())}
              className={`px-3 py-1.5 rounded-sm transition-all ${timerSetting === t.toString() ? 'bg-primary/20 text-primary' : 'text-muted hover:text-foreground'}`}
            >
              {t}
            </button>
          ))}
          <button
            onClick={() => setTimerSetting("custom")}
            className={`px-3 py-1.5 rounded-sm transition-all ${timerSetting === "custom" ? 'bg-primary/20 text-primary' : 'text-muted hover:text-foreground'}`}
          >
            custom
          </button>
        </div>

        {timerSetting === "custom" && (
          <input 
            type="number" 
            value={customTime}
            min={15}
            max={120}
            onChange={(e) => setCustomTime(Math.max(15, Math.min(120, parseInt(e.target.value) || 60)))}
            className="bg-background border border-border px-3 py-1.5 outline-none focus:border-primary w-20 text-center rounded-sm"
          />
        )}
      </div>

      <div className="flex justify-center mb-8">
        <button 
          onClick={initPractice}
          className="flex items-center gap-2 px-4 py-2 text-muted hover:text-primary transition-colors focus:outline-none"
        >
          <RotateCcw className="w-5 h-5" />
        </button>
      </div>

      {capsLockOn && (
        <div className="mb-4 flex items-center gap-2 text-destructive border border-destructive/20 bg-destructive/10 px-4 py-3 font-mono text-xs tracking-widest uppercase">
          <AlertCircle className="w-4 h-4" /> Caps lock is on
        </div>
      )}
      {challengeError ? <p role="alert" className="mb-4 font-mono text-xs text-red-400">{challengeError}</p> : null}

      {/* Typing Area */}
      <div 
        ref={typingAreaRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className="relative min-h-[300px] bg-background-2 p-8 text-xl md:text-2xl leading-relaxed font-mono outline-none cursor-text selection:bg-transparent"
      >
        <div className="absolute inset-0 pointer-events-none opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(rgba(238,236,228,1) 1px, transparent 1px)', backgroundSize: '100% 2.2rem' }} />
        
        <div className="relative z-10 break-words opacity-80" style={{ wordBreak: 'break-word' }}>
          {text.split('').map((char, index) => {
            let colorClass = "text-muted opacity-50"; // pending
            let isCurrent = false;

            if (index < inputState.typed.length) {
              colorClass = inputState.errors.includes(index) ? "text-destructive bg-destructive/20" : "text-foreground";
            } else if (index === inputState.typed.length) {
              isCurrent = true;
            }

            return (
              <span key={index} className="relative">
                {isCurrent && (
                  <span className="absolute left-0 bottom-0 w-full h-[3px] bg-primary animate-pulse" />
                )}
                <span className={colorClass}>{char}</span>
              </span>
            );
          })}
        </div>
      </div>
      
      <div className="mt-6 flex justify-between items-center text-muted font-mono text-[10px] tracking-widest uppercase">
        <span>Click or start typing anywhere</span>
        <span><strong className="text-primary font-normal">ESC</strong> to reset</span>
      </div>
    </div>
  );
}
