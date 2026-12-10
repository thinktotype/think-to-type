import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Brain, Lightbulb, SkipForward, Award } from "lucide-react";
import { sound } from "@/lib/sound";
import { ArcadeStageFrame } from "@/modules/arcade/ArcadeStageFrame";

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
    <ArcadeStageFrame
      title="Word Puzzle"
      category="Puzzle"
      icon={<Brain className="w-4 h-4" />}
      soundEnabled={soundEnabled}
      onToggleSound={toggleSound}
      onRestart={startGame}
      restartLabel="Start Puzzle (Shift+Enter)"
      hudItems={[
        { label: "Puzzle Score", value: score.toLocaleString(), tone: "cobalt" },
        {
          label: "Time Remaining",
          value: (
            <span className={timeLeft < 15 ? "text-red-400 animate-pulse" : "text-[#F6EDD6]"}>
              {timeLeft}s
            </span>
          ),
        },
        { label: "Solved Puzzles", value: solvedCount },
        { label: "Streak Bonus", value: `${streak}x`, tone: "amber" },
      ]}
      bottomDock={
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <input
            ref={inputRef}
            type="text"
            value={userGuess}
            onChange={handleInputChange}
            disabled={!isPlaying}
            placeholder={isPlaying ? "TYPE UNSCRAMBLED WORD..." : "Press Enter or click Start Deciphering..."}
            className="w-full sm:flex-1 px-4 py-2.5 rounded-xl bg-[#0B0E14] border border-white/15 text-center font-mono text-base sm:text-lg tracking-[0.25em] uppercase text-[#F6EDD6] placeholder:text-[#EAE0C4]/40 focus:outline-none focus:border-[#60A5FA] transition-colors disabled:opacity-50"
            autoFocus
          />

          {isPlaying ? (
            <button
              type="button"
              onClick={handleSkip}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-[#EAE0C4]/80 hover:text-red-400 hover:border-red-400/50 transition-colors cursor-pointer shrink-0"
            >
              <SkipForward className="w-3.5 h-3.5" /> Skip (Resets Streak)
            </button>
          ) : !isGameOver ? (
            <button
              type="button"
              onClick={startGame}
              className="px-5 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFDF7] font-mono text-xs uppercase tracking-wider font-bold transition-colors cursor-pointer shrink-0"
            >
              Start Deciphering
            </button>
          ) : null}
        </div>
      }
    >
      {/* Puzzle Arena */}
      <div
        onClick={() => inputRef.current?.focus()}
        className="relative flex-1 min-h-0 w-full rounded-2xl border border-white/10 bg-[#121620] p-5 sm:p-8 flex flex-col items-center justify-center text-center overflow-y-auto shadow-2xl"
      >
        {!isPlaying && !isGameOver && (
          <div className="flex flex-col items-center justify-center max-w-md">
            <div className="w-14 h-14 rounded-2xl border border-[#60A5FA]/40 bg-[#2563EB]/20 flex items-center justify-center mb-4">
              <Brain className="w-7 h-7 text-[#60A5FA]" />
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight uppercase mb-2">Word Puzzle</h2>
            <p className="text-[#EAE0C4]/75 text-sm mb-6 leading-relaxed">
              Unscramble digital cipher tiles before the clock expires. Every solved word adds 5 bonus seconds and stacks your streak multiplier.
            </p>
            <button
              type="button"
              onClick={startGame}
              className="px-8 py-3.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFDF7] font-mono text-xs uppercase tracking-widest font-bold transition-transform active:scale-95 shadow-xl cursor-pointer"
            >
              Start Deciphering (Press Enter)
            </button>
          </div>
        )}

        {isGameOver && (
          <div className="flex flex-col items-center justify-center">
            <div className="w-14 h-14 rounded-2xl border border-[#60A5FA]/40 bg-[#2563EB]/20 flex items-center justify-center mb-3 text-[#60A5FA]">
              <Award className="w-7 h-7" />
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight uppercase mb-1">Time Expired!</h2>
            <p className="text-[#EAE0C4]/70 text-xs uppercase tracking-widest font-mono mb-5">
              Puzzle session finalized.
            </p>

            <div className="grid grid-cols-2 gap-3 max-w-xs w-full mb-6">
              <div className="p-3 rounded-xl border border-white/10 bg-white/[0.04]">
                <span className="block font-mono text-[10px] uppercase text-[#EAE0C4]/60">Final Score</span>
                <span className="font-mono text-lg font-bold text-[#60A5FA]">{score.toLocaleString()}</span>
              </div>
              <div className="p-3 rounded-xl border border-white/10 bg-white/[0.04]">
                <span className="block font-mono text-[10px] uppercase text-[#EAE0C4]/60">Solved</span>
                <span className="font-mono text-lg font-bold text-[#F6EDD6]">{solvedCount}</span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={startGame}
                className="px-7 py-3 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFDF7] font-mono text-xs uppercase tracking-widest font-bold transition-transform active:scale-95 cursor-pointer"
              >
                Play Again (Shift+Enter)
              </button>
              <Link
                to="/games"
                className="px-6 py-3 rounded-full border border-white/15 bg-white/5 font-mono text-xs uppercase tracking-widest text-[#F6EDD6] hover:bg-white/10 transition-colors"
              >
                Exit to Arcade
              </Link>
            </div>
          </div>
        )}

        {isPlaying && (
          <div className="w-full max-w-2xl flex flex-col items-center">
            {/* Scrambled Letter Tiles */}
            <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mb-6">
              {scrambled.split("").map((letter, i) => (
                <div
                  key={`${currentIdx}-${i}`}
                  className="w-11 h-14 sm:w-14 sm:h-16 rounded-xl border-b-[4px] border-[#B89B2D] bg-[#F4D35E] text-[#171510] flex items-center justify-center font-mono text-2xl sm:text-3xl font-bold shadow-lg"
                >
                  {letter}
                </div>
              ))}
            </div>

            {/* Hint Box */}
            <div className="min-h-[48px] flex items-center justify-center">
              {showHint ? (
                <div className="px-4 py-2.5 rounded-xl border border-[#F4D35E]/40 bg-[#F4D35E]/10 flex items-center gap-2 text-xs font-mono text-[#F6EDD6]">
                  <Lightbulb className="w-4 h-4 text-[#F4D35E] shrink-0" />
                  <span>HINT: {currentItem.hint}</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowHint(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-mono uppercase tracking-widest text-[#EAE0C4]/80 hover:text-white hover:border-[#F4D35E]/50 transition-colors cursor-pointer"
                >
                  <Lightbulb className="w-4 h-4 text-[#F4D35E]" /> Reveal Hint (50pt Bonus Unused)
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </ArcadeStageFrame>
  );
}
