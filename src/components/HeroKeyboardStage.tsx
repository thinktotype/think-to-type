import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { RotateCcw } from "lucide-react";

export type HeroStageMode = "practice" | "academy" | "arcade";

const MODE_PHRASES: Record<HeroStageMode, string[]> = {
  practice: [
    "rhythm and steady fingers always outpace rushed keystrokes.",
    "const velocity = (chars / 5) / (elapsedMs / 60000);",
    "steady cadence beats frantic bursts on every sprint.",
  ],
  academy: [
    "anchor index fingers on f and j before every drill.",
    "asdf jkl; reach cleanly without looking down.",
    "smooth finger transitions build lasting muscle memory.",
  ],
  arcade: [
    "clear incoming falling words before they drop below.",
    "four speed lanes reward clean unbroken combos.",
    "shield integrity holds when every keystroke lands.",
  ],
};

interface KeyDef {
  label: string;
  key: string;
  widthClass?: string;
  variant?: "alpha" | "mod" | "accent";
  playable?: boolean;
}

const KEYBOARD_ROWS: KeyDef[][] = [
  [
    { label: "Esc", key: "escape", widthClass: "flex-[1.1]", variant: "accent", playable: false },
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
    { label: "Del", key: "backspace", widthClass: "flex-[1.35]", variant: "mod", playable: false },
  ],
  [
    { label: "Tab", key: "tab", widthClass: "flex-[1.35]", variant: "mod", playable: false },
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
    { label: "Enter", key: "enter", widthClass: "flex-[1.65]", variant: "accent", playable: false },
  ],
  [
    { label: "Shift", key: "shift", widthClass: "flex-[1.8]", variant: "mod", playable: false },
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
    { label: "Fn", key: "fn", widthClass: "flex-[1.3]", variant: "mod", playable: false },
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

const VARIANT_CLASSES: Record<NonNullable<KeyDef["variant"]>, { skirt: string; cap: string; legend: string }> = {
  alpha: {
    skirt: "bg-[#C7BBA0]",
    cap: "bg-gradient-to-b from-[#FAF3E3] to-[#EBE0C5] border-[#FFFDF7]/80",
    legend: "text-[#171510]",
  },
  mod: {
    skirt: "bg-[#110F0B]",
    cap: "bg-gradient-to-b from-[#2F2B23] to-[#201D17] border-white/15",
    legend: "text-[#EAE0C4]",
  },
  accent: {
    skirt: "bg-[#B53D0E]",
    cap: "bg-gradient-to-b from-[#FF7B42] to-[#E8541A] border-[#FFAE87]/60",
    legend: "text-[#171510]",
  },
};

export function HeroKeyboardStage({ activeMode = "practice" }: { activeMode?: HeroStageMode }) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [typedCount, setTypedCount] = useState(0);
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [interactive, setInteractive] = useState(false);
  const [userTyped, setUserTyped] = useState("");
  const [userErrors, setUserErrors] = useState(0);
  const [userStartAt, setUserStartAt] = useState<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const phrases = MODE_PHRASES[activeMode] ?? MODE_PHRASES.practice;
  const phrase = phrases[phraseIndex % phrases.length];

  // Interactive cursor tilt values mapped cleanly onto a 3D resting pitch.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springConfig = { stiffness: 180, damping: 24 };
  const rotateY = useSpring(useTransform(pointerX, [-1, 1], [-8, 3]), springConfig);
  const rotateX = useSpring(useTransform(pointerY, [-1, 1], [23, 14]), springConfig);

  useEffect(() => {
    setPhraseIndex(0);
    setTypedCount(0);
    setUserTyped("");
    setUserErrors(0);
    setUserStartAt(null);
    setPressedKey(null);
  }, [activeMode]);

  useEffect(() => {
    if (interactive) return;

    let timer: ReturnType<typeof setTimeout>;
    let releaseTimer: ReturnType<typeof setTimeout>;

    if (typedCount < phrase.length) {
      const char = phrase[typedCount];
      const baseDelay = char === " " ? 130 : 84;
      const jitter = (typedCount * 37) % 42;
      timer = setTimeout(() => {
        setPressedKey(normalizeKey(char));
        setTypedCount((count) => count + 1);
        releaseTimer = setTimeout(() => setPressedKey(null), 115);
      }, baseDelay + jitter);
    } else {
      timer = setTimeout(() => {
        setTypedCount(0);
        setPhraseIndex((idx) => (idx + 1) % phrases.length);
      }, 1500);
    }

    return () => {
      clearTimeout(timer);
      clearTimeout(releaseTimer);
    };
  }, [interactive, phrase, phrases.length, typedCount]);

  const activeProgress = interactive ? userTyped.length : typedCount;
  const upcomingChar = phrase[activeProgress] ?? "";
  const upcomingNormalized = upcomingChar ? normalizeKey(upcomingChar) : "";

  const liveWpm = useMemo(() => {
    if (!interactive) {
      return 86 + ((phraseIndex * 7 + Math.floor(typedCount / 5)) % 14);
    }
    if (!userStartAt || userTyped.length === 0) return 0;
    const elapsedMinutes = Math.max(0.02, (Date.now() - userStartAt) / 60_000);
    const correct = Math.max(0, userTyped.length - userErrors);
    return Math.round(correct / 5 / elapsedMinutes);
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
          setPhraseIndex((idx) => (idx + 1) % phrases.length);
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
    [interactive, phrase, phrases.length],
  );

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      resetToAutoDemo();
      return;
    }
    if (event.key === "Backspace" && interactive) {
      event.preventDefault();
      setPressedKey("backspace");
      setTimeout(() => setPressedKey(null), 120);
      setUserTyped((prev) => prev.slice(0, -1));
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return;
    event.preventDefault();
    handleManualInput(event.key);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    pointerX.set(nx);
    pointerY.set(ny);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const renderKeycap = (item: KeyDef) => {
    const isPressed = pressedKey === item.key;
    const isNext = upcomingNormalized === item.key;
    const isHome = item.key === "f" || item.key === "j";
    const styleSet = VARIANT_CLASSES[item.variant ?? "alpha"];
    const canTypeChar = item.playable !== false;

    return (
      <div
        key={item.key}
        className={`relative rounded-lg bg-[#0D0C09] p-[2px] ${item.widthClass ?? "flex-1"}`}
      >
        {/* Under-switch glow aura on active keypress */}
        {(isPressed || isNext) && (
          <span
            aria-hidden="true"
            className={`absolute inset-0 rounded-lg pointer-events-none transition-opacity ${
              isPressed
                ? "bg-[#FF6B2B]/55 blur-[4px] opacity-100"
                : "bg-[#FF6B2B]/25 blur-[2px] opacity-80"
            }`}
          />
        )}

        {/* 3D Keycap Skirt + Spring Crown */}
        <div className={`relative rounded-[7px] pb-[5px] transition-colors ${styleSet.skirt}`}>
          <motion.button
            type="button"
            tabIndex={-1}
            onClick={() => {
              if (item.key === "escape") resetToAutoDemo();
              else if (item.key === "backspace" && interactive) setUserTyped((p) => p.slice(0, -1));
              else if (canTypeChar) handleManualInput(item.key);
              stageRef.current?.focus();
            }}
            animate={{
              y: isPressed ? 4 : 0,
              scale: isPressed ? 0.97 : 1,
            }}
            transition={{ type: "spring", stiffness: 680, damping: 28 }}
            aria-label={`Key ${item.label}`}
            className={`relative w-full h-8 sm:h-10 rounded-[7px] border flex items-center justify-center font-mono text-[10px] sm:text-xs font-bold tracking-tight shadow-inner cursor-pointer ${
              isPressed
                ? "bg-[#FF6B2B] border-[#FFC4A8] text-[#171510]"
                : isNext
                  ? `${styleSet.cap} ${styleSet.legend} ring-2 ring-[#FF6B2B]`
                  : `${styleSet.cap} ${styleSet.legend}`
            }`}
          >
            <span>{item.label}</span>
            {isHome && (
              <span
                aria-hidden="true"
                className={`absolute bottom-1 left-1/2 -translate-x-1/2 w-3 h-[2px] rounded-full ${
                  isPressed ? "bg-[#171510]" : "bg-[#FF6B2B]"
                }`}
              />
            )}
          </motion.button>
        </div>
      </div>
    );
  };

  return (
    <div
      ref={stageRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="Interactive 3D mechanical keyboard. Click or type on your keyboard to test it live."
      className="relative outline-none select-none cursor-text"
    >
      {/* Floating OLED Telemetry & Typing Ribbon */}
      <motion.div
        initial={false}
        className="relative z-20 rounded-2xl bg-[#171510]/95 backdrop-blur-md border border-white/15 px-4 sm:px-5 py-4 mb-3 shadow-[0_22px_50px_-18px_rgba(0,0,0,0.65)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[#FF6B2B] shadow-[0_0_10px_#FF6B2B]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#EAE0C4]">
              {interactive ? "Live Keyboard Input" : "Keystroke Preview"}
            </span>
          </div>

          <div className="flex items-center gap-4 font-mono text-xs tabular-nums">
            <span className="rounded-md bg-white/5 px-2 py-0.5 border border-white/10">
              <span className="text-[#9196A1] mr-1.5">WPM</span>
              <span className="text-[#F6EDD6] font-bold">{liveWpm}</span>
            </span>
            <span className="rounded-md bg-white/5 px-2 py-0.5 border border-white/10">
              <span className="text-[#9196A1] mr-1.5">ACC</span>
              <span className="text-[#4ECDC4] font-bold">{liveAccuracy}%</span>
            </span>
            {interactive && (
              <button
                type="button"
                onClick={resetToAutoDemo}
                className="inline-flex items-center gap-1 rounded-full bg-[#F6EDD6] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#171510] hover:bg-white transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                Auto
              </button>
            )}
          </div>
        </div>

        <p className="font-mono text-xs sm:text-sm leading-relaxed tracking-wide break-words min-h-[42px]">
          {phrase.split("").map((char, index) => {
            const isTyped = index < activeProgress;
            const isCurrent = index === activeProgress;
            const isWrong = interactive && isTyped && userTyped[index] !== char;

            return (
              <span
                key={index}
                className={
                  isWrong
                    ? "text-[#F87171] bg-[#F87171]/20 rounded-xs"
                    : isTyped
                      ? "text-[#F6EDD6]"
                      : isCurrent
                        ? "text-[#171510] bg-[#FF6B2B] px-0.5 rounded-xs font-bold"
                        : "text-[#9196A1]/55"
                }
              >
                {char}
              </span>
            );
          })}
        </p>
      </motion.div>

      {/* True CSS 3D Extruded Mechanical Keyboard */}
      <div className="perspective-keyboard relative pb-5">
        {/* Ambient cast desk shadow */}
        <div
          aria-hidden="true"
          className="absolute inset-x-8 bottom-1 h-12 rounded-full bg-[#171510]/80 blur-2xl pointer-events-none"
        />

        <motion.div
          style={shouldReduceMotion ? undefined : { rotateX, rotateY, rotateZ: 0.75 }}
          className="preserve-3d relative mx-auto origin-center"
        >
          {/* Upper Bevel + Key Switch Deck */}
          <div className="rounded-t-2xl rounded-b-lg bg-gradient-to-b from-[#2C2820] via-[#211E17] to-[#171510] p-2.5 sm:p-4 border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]">
            <div className="rounded-xl bg-[#100F0B] p-2 sm:p-2.5 border border-black/80 shadow-inner flex flex-col gap-1.5 sm:gap-2">
              {KEYBOARD_ROWS.map((row, rowIndex) => (
                <div key={rowIndex} className="flex gap-1 sm:gap-1.5 w-full">
                  {row.map(renderKeycap)}
                </div>
              ))}

              {/* Row 4: Modifiers + 6.25u 3D Cream Spacebar */}
              <div className="flex gap-1 sm:gap-1.5 w-full items-stretch">
                <div className="hidden sm:block flex-[1.15] rounded-lg bg-[#0D0C09] p-[2px]">
                  <div className="rounded-[7px] pb-[5px] bg-[#110F0B]">
                    <div className="h-9 rounded-[7px] border border-white/10 bg-gradient-to-b from-[#2F2B23] to-[#201D17] flex items-center justify-center font-mono text-[10px] font-bold text-[#9196A1]">
                      Ctrl
                    </div>
                  </div>
                </div>

                <div className="flex-1 rounded-lg bg-[#0D0C09] p-[2px]">
                  <div className="rounded-[7px] pb-[5px] bg-[#110F0B]">
                    <div className="h-8 sm:h-9 rounded-[7px] border border-white/10 bg-gradient-to-b from-[#2F2B23] to-[#201D17] flex items-center justify-center font-mono text-[10px] font-bold text-[#9196A1]">
                      Alt
                    </div>
                  </div>
                </div>

                {/* Spacebar 3D Keycap */}
                <div className="relative rounded-lg bg-[#0D0C09] p-[2px] flex-[4.6]">
                  {(pressedKey === " " || upcomingNormalized === " ") && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-lg bg-[#FF6B2B]/45 blur-[4px] pointer-events-none"
                    />
                  )}
                  <div className="relative rounded-[7px] pb-[5px] bg-[#C7BBA0]">
                    <motion.button
                      type="button"
                      tabIndex={-1}
                      onClick={() => {
                        handleManualInput(" ");
                        stageRef.current?.focus();
                      }}
                      animate={{ y: pressedKey === " " ? 4 : 0 }}
                      transition={{ type: "spring", stiffness: 680, damping: 28 }}
                      className={`relative w-full h-8 sm:h-9 rounded-[7px] border flex items-center justify-center font-mono text-[10px] uppercase tracking-[0.22em] font-bold cursor-pointer ${
                        pressedKey === " "
                          ? "bg-[#FF6B2B] border-[#FFC4A8] text-[#171510]"
                          : upcomingNormalized === " "
                            ? "bg-gradient-to-b from-[#FAF3E3] to-[#EBE0C5] text-[#171510] ring-2 ring-[#FF6B2B]"
                            : "bg-gradient-to-b from-[#FAF3E3] to-[#EBE0C5] border-[#FFFDF7]/80 text-[#6B6454]"
                      }`}
                    >
                      Space
                    </motion.button>
                  </div>
                </div>

                <div className="flex-1 rounded-lg bg-[#0D0C09] p-[2px]">
                  <div className="rounded-[7px] pb-[5px] bg-[#110F0B]">
                    <div className="h-8 sm:h-9 rounded-[7px] border border-white/10 bg-gradient-to-b from-[#2F2B23] to-[#201D17] flex items-center justify-center font-mono text-[10px] font-bold text-[#9196A1]">
                      Alt
                    </div>
                  </div>
                </div>

                <div className="hidden sm:block flex-[1.2] rounded-lg bg-[#0D0C09] p-[2px]">
                  <div className="rounded-[7px] pb-[5px] bg-[#110F0B]">
                    <div className="h-9 rounded-[7px] border border-white/10 bg-gradient-to-b from-[#2F2B23] to-[#201D17] flex items-center justify-center font-mono text-[10px] font-bold text-[#9196A1]">
                      Ctrl
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3D Extruded Aluminum Front Lip / Chassis Thickness */}
          <div className="h-4 sm:h-5 mx-[2px] rounded-b-2xl bg-gradient-to-b from-[#332E24] via-[#1C1A14] to-[#0D0C09] border-x border-b border-white/15 px-5 flex items-center justify-between shadow-[0_18px_30px_-10px_rgba(0,0,0,0.85)]">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B2B]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#4ECDC4]/70" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#F6EDD6]/35" />
            </div>
            <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#A99E88]">
              Tactile 60% CNC · Type Anywhere
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
