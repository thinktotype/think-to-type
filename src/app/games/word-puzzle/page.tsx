"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Volume2, VolumeX, RotateCcw, Brain, Lightbulb, SkipForward, Award } from "lucide-react";
import { sound } from "@/lib/sound";

interface PuzzleWord {
  word: string;
  hint: string;
}

const PUZZLE_WORDS: PuzzleWord[] = [
  { word: "KEYBOARD", hint: "Essential peripheral with alphanumeric keys" },
  { word: "ALGORITHM", hint: "Step-by-step formula for solving a problem" },
  { word: "TERMINAL", hint: "Command line interface for system control" },
  { word: "VELOCITY", hint: "Speed in a given direction; high typing rate" },
  { word: "FIREWALL", hint: "Network security system monitoring traffic" },
  { word: "DATABASE", hint: "Structured collection of indexed information" },
  { word: "ENCRYPTION", hint: "Encoding information to prevent unauthorized access" },
  { word: "PROTOCOL", hint: "Set of rules governing digital communication" },
  { word: "COMPILER", hint: "Translates high-level code into machine instructions" },
  { word: "SYNAPSE", hint: "Junction between two nerve cells transmitting impulses" },
  { word: "FIBEROPTIC", hint: "High-speed transmission of light pulses through cables" },
  { word: "SATELLITE", hint: "Orbital craft relaying signals across the globe" }
];

function scrambleWord(word: string): string {
  const arr = word.split("");
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Ensure not identical to original
  if (arr.join("") === word && word.length > 2) {
    return scrambleWord(word);
  }
  return arr.join("");
}

export default function WordPuzzleGame() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [scrambled, setScrambled] = useState("");
  const [userGuess, setUserGuess] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [shakeError, setShakeError] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const isPlayingRef = useRef(false);
  isPlayingRef.current = isPlaying;

  const toggleSound = () => {
    sound.enabled = !soundEnabled;
    setSoundEnabled(!soundEnabled);
  };

  const loadPuzzle = (index: number) => {
    const puzzle = PUZZLE_WORDS[index % PUZZLE_WORDS.length];
    setScrambled(scrambleWord(puzzle.word));
    setUserGuess("");
    setShowHint(false);
    setShakeError(false);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const startGame = () => {
    setScore(0);
    setStreak(0);
    setSolvedCount(0);
    setTimeLeft(60);
    setCurrentIdx(0);
    setIsGameOver(false);
    setIsPlaying(true);
    isPlayingRef.current = true;
    loadPuzzle(0);
  };

  // Timer countdown
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setIsPlaying(false);
          setIsGameOver(true);
          sound.playGameOver();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying]);

  // Handle guess submission
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.toUpperCase();
    setUserGuess(val);
    sound.playKeypress();

    const currentWord = PUZZLE_WORDS[currentIdx % PUZZLE_WORDS.length].word;
    if (val === currentWord) {
      // Solved!
      sound.playSuccess(660);
      const points = 100 + streak * 25 + (showHint ? 0 : 50);
      setScore(s => s + points);
      setStreak(st => st + 1);
      setSolvedCount(c => c + 1);
      setTimeLeft(t => Math.min(90, t + 5)); // Bonus 5s

      // Next puzzle
      const nextIdx = currentIdx + 1;
      setCurrentIdx(nextIdx);
      loadPuzzle(nextIdx);
    }
  };

  const handleSkip = () => {
    sound.playError();
    setStreak(0);
    const nextIdx = currentIdx + 1;
    setCurrentIdx(nextIdx);
    loadPuzzle(nextIdx);
  };

  const currentItem = PUZZLE_WORDS[currentIdx % PUZZLE_WORDS.length];

  // Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && e.key === "Enter") {
        e.preventDefault();
        startGame();
      }
      if (!isPlaying && !isGameOver && e.key === "Enter") {
        startGame();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPlaying, isGameOver]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Top Header Controls */}
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/games"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Exit to Arcade
        </Link>
        <div className="flex items-center gap-4">
          <button
            onClick={toggleSound}
            className="p-2 border border-border bg-background-2 hover:border-primary text-muted hover:text-foreground transition-colors"
            title={soundEnabled ? "Mute" : "Unmute"}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-primary" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            onClick={startGame}
            className="inline-flex items-center gap-2 px-4 py-2 border border-border bg-background-2 hover:border-primary font-mono text-xs uppercase tracking-widest text-foreground transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Start Puzzle (Shift+Enter)
          </button>
        </div>
      </div>

      {/* Puzzle HUD */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="p-3 border border-border bg-background-2 flex flex-col">
          <span className="font-mono text-[10px] uppercase text-muted tracking-widest">Puzzle Score</span>
          <span className="font-mono text-2xl font-bold text-primary">{score.toLocaleString()}</span>
        </div>
        <div className="p-3 border border-border bg-background-2 flex flex-col">
          <span className="font-mono text-[10px] uppercase text-muted tracking-widest">Time Remaining</span>
          <span className={`font-mono text-2xl font-bold ${timeLeft < 15 ? "text-red-500 animate-pulse" : "text-foreground"}`}>
            {timeLeft}s
          </span>
        </div>
        <div className="p-3 border border-border bg-background-2 flex flex-col">
          <span className="font-mono text-[10px] uppercase text-muted tracking-widest">Solved Puzzles</span>
          <span className="font-mono text-2xl font-bold text-foreground">{solvedCount}</span>
        </div>
        <div className="p-3 border border-border bg-background-2 flex flex-col">
          <span className="font-mono text-[10px] uppercase text-muted tracking-widest">Streak Bonus</span>
          <span className="font-mono text-2xl font-bold text-amber-400">{streak}x</span>
        </div>
      </div>

      {/* Puzzle Arena */}
      <div className="relative border border-border bg-background-2 p-8 sm:p-12 mb-6 min-h-[380px] flex flex-col items-center justify-center text-center">
        {!isPlaying && !isGameOver && (
          <div className="flex flex-col items-center justify-center p-6">
            <div className="w-16 h-16 rounded-full border border-primary/40 bg-primary/10 flex items-center justify-center mb-6">
              <Brain className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-tight uppercase mb-3">Word Puzzle</h2>
            <p className="text-muted text-sm max-w-md mb-8 leading-relaxed">
              Unscramble digital cipher strings before the clock expires. Every correct word adds 5 bonus seconds and stacks your streak multiplier!
            </p>
            <button
              onClick={startGame}
              className="px-8 py-3.5 bg-primary text-background font-mono text-xs uppercase tracking-widest font-bold hover:bg-primary/90 transition-transform active:scale-95 shadow-[0_0_20px_rgba(216,255,62,0.3)]"
            >
              Start Deciphering (Press Enter)
            </button>
          </div>
        )}

        {isGameOver && (
          <div className="flex flex-col items-center justify-center p-6">
            <div className="w-16 h-16 rounded-full border border-primary/40 bg-primary/10 flex items-center justify-center mb-4 text-primary">
              <Award className="w-8 h-8" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-tight uppercase mb-2">Time Expired!</h2>
            <p className="text-muted text-xs uppercase tracking-widest font-mono mb-6">
              Puzzle session finalized.
            </p>

            <div className="grid grid-cols-2 gap-4 max-w-xs w-full mb-8">
              <div className="p-3 border border-border bg-background">
                <span className="block font-mono text-[10px] uppercase text-muted">Final Score</span>
                <span className="font-mono text-xl font-bold text-primary">{score.toLocaleString()}</span>
              </div>
              <div className="p-3 border border-border bg-background">
                <span className="block font-mono text-[10px] uppercase text-muted">Solved</span>
                <span className="font-mono text-xl font-bold text-foreground">{solvedCount}</span>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={startGame}
                className="px-8 py-3.5 bg-primary text-background font-mono text-xs uppercase tracking-widest font-bold hover:bg-primary/90 transition-transform active:scale-95"
              >
                Play Again (Shift+Enter)
              </button>
              <Link
                href="/games"
                className="px-6 py-3.5 border border-border bg-background font-mono text-xs uppercase tracking-widest text-foreground hover:border-primary transition-colors"
              >
                Arcade Menu
              </Link>
            </div>
          </div>
        )}

        {isPlaying && (
          <div className="w-full max-w-lg flex flex-col items-center">
            {/* Scrambled Letter Tiles */}
            <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-8">
              {scrambled.split("").map((letter, i) => (
                <div
                  key={i}
                  className="w-12 h-14 sm:w-14 sm:h-16 border border-primary/60 bg-background flex items-center justify-center font-mono text-2xl sm:text-3xl font-bold text-primary shadow-[0_0_15px_rgba(216,255,62,0.15)] animate-in zoom-in-50 duration-200"
                >
                  {letter}
                </div>
              ))}
            </div>

            {/* Hint Box */}
            <div className="min-h-[48px] mb-6 flex items-center justify-center">
              {showHint ? (
                <div className="p-3 border border-border bg-background/80 flex items-center gap-2 text-xs font-mono text-muted">
                  <Lightbulb className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>HINT: {currentItem.hint}</span>
                </div>
              ) : (
                <button
                  onClick={() => setShowHint(true)}
                  className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-muted hover:text-foreground transition-colors"
                >
                  <Lightbulb className="w-4 h-4 text-amber-400" /> Reveal Intelligence Hint
                </button>
              )}
            </div>

            {/* Input Box */}
            <div className="w-full relative mb-4">
              <input
                ref={inputRef}
                type="text"
                value={userGuess}
                onChange={handleInputChange}
                placeholder="TYPE UNSCRAMBLED WORD..."
                className={`w-full px-6 py-4 bg-background border text-center font-mono text-xl sm:text-2xl tracking-[0.3em] uppercase text-foreground focus:outline-none transition-all ${
                  shakeError ? "border-red-500 animate-shake" : "border-border focus:border-primary"
                }`}
                autoFocus
              />
            </div>

            {/* Skip Option */}
            <button
              onClick={handleSkip}
              className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted hover:text-red-400 transition-colors"
            >
              <SkipForward className="w-3.5 h-3.5" /> Skip Word (Resets Streak)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
