"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, Volume2, VolumeX, RotateCcw, Hash, Binary, Heart, Award } from "lucide-react";
import { sound } from "@/lib/sound";

interface FallingNumber {
  id: number;
  value: string;
  display: string;
  x: number;
  y: number;
  speed: number;
  popped?: boolean;
}

const NUMBER_PATTERNS = [
  "7", "42", "99", "128", "256", "512", "1024", "2048", "4096",
  "314", "777", "911", "1337", "8080", "3000", "5000", "8492",
  "60", "360", "720", "1080", "1920", "443", "80", "22", "21"
];

export default function NumberMatrixGame() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);
  const [numbersTyped, setNumbersTyped] = useState(0);
  const [inputVal, setInputVal] = useState("");

  const [fallingNumbers, setFallingNumbers] = useState<FallingNumber[]>([]);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const numbersRef = useRef<FallingNumber[]>([]);
  const livesRef = useRef(3);
  const levelRef = useRef(1);
  const comboRef = useRef(0);
  const isPlayingRef = useRef(false);

  numbersRef.current = fallingNumbers;
  livesRef.current = lives;
  levelRef.current = level;
  comboRef.current = combo;
  isPlayingRef.current = isPlaying;

  const toggleSound = () => {
    sound.enabled = !soundEnabled;
    setSoundEnabled(!soundEnabled);
  };

  const spawnNumber = useCallback(() => {
    if (!isPlayingRef.current || !containerRef.current) return;
    const val = NUMBER_PATTERNS[Math.floor(Math.random() * NUMBER_PATTERNS.length)];

    if (numbersRef.current.some(n => n.value === val && !n.popped)) {
      return;
    }

    const rect = containerRef.current.getBoundingClientRect();
    const maxX = Math.max(100, rect.width - 120);
    const x = Math.floor(Math.random() * maxX) + 30;
    const baseSpeed = 0.8 + levelRef.current * 0.22;

    const newNum: FallingNumber = {
      id: Date.now() + Math.random(),
      value: val,
      display: val,
      x,
      y: 10,
      speed: baseSpeed + Math.random() * 0.4,
    };

    setFallingNumbers(prev => [...prev, newNum]);
  }, []);

  const startGame = () => {
    setScore(0);
    setCombo(0);
    setLives(3);
    setLevel(1);
    setNumbersTyped(0);
    setInputVal("");
    setFallingNumbers([]);
    setIsGameOver(false);
    setIsPlaying(true);
    isPlayingRef.current = true;
    livesRef.current = 3;
    levelRef.current = 1;

    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleMiss = (id: number) => {
    sound.playError();
    setFallingNumbers(prev => prev.filter(n => n.id !== id));
    setCombo(0);
    comboRef.current = 0;

    setLives(prev => {
      const next = prev - 1;
      livesRef.current = next;
      if (next <= 0) {
        setIsPlaying(false);
        isPlayingRef.current = false;
        setIsGameOver(true);
        sound.playGameOver();
      }
      return next;
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.trim();
    setInputVal(val);
    sound.playKeypress();

    const matchedIdx = numbersRef.current.findIndex(
      n => !n.popped && n.value === val
    );

    if (matchedIdx !== -1) {
      const target = numbersRef.current[matchedIdx];
      const newCombo = comboRef.current + 1;
      setCombo(newCombo);
      comboRef.current = newCombo;

      if (newCombo % 3 === 0) {
        sound.playCombo(newCombo);
      } else {
        sound.playSuccess(700);
      }

      setScore(prev => prev + 100 * levelRef.current + newCombo * 20);
      setNumbersTyped(prev => {
        const next = prev + 1;
        if (next % 8 === 0) {
          setLevel(l => {
            const nextLvl = l + 1;
            levelRef.current = nextLvl;
            sound.playLevelUp();
            return nextLvl;
          });
        }
        return next;
      });

      setFallingNumbers(prev =>
        prev.map(n => (n.id === target.id ? { ...n, popped: true } : n))
      );
      setTimeout(() => {
        setFallingNumbers(prev => prev.filter(n => n.id !== target.id));
      }, 200);

      setInputVal("");
    }
  };

  // Falling loop
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      if (!containerRef.current || !isPlayingRef.current) return;
      const height = containerRef.current.clientHeight;

      setFallingNumbers(prev => {
        const updated: FallingNumber[] = [];
        for (const n of prev) {
          if (n.popped) {
            updated.push(n);
            continue;
          }
          const nextY = n.y + n.speed * 2.0;
          if (nextY >= height - 70) {
            handleMiss(n.id);
          } else {
            updated.push({ ...n, y: nextY });
          }
        }
        return updated;
      });
    }, 33);

    return () => clearInterval(interval);
  }, [isPlaying]);

  // Spawner loop
  useEffect(() => {
    if (!isPlaying) return;
    const spawnRate = Math.max(850, 2200 - level * 200);
    const timer = setInterval(() => {
      spawnNumber();
    }, spawnRate);

    return () => clearInterval(timer);
  }, [isPlaying, level, spawnNumber]);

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
    <div className="container mx-auto px-4 py-8 max-w-5xl">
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
            <RotateCcw className="w-3.5 h-3.5" /> Start Matrix (Shift+Enter)
          </button>
        </div>
      </div>

      {/* HUD Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-4">
        <div className="p-3 border border-border bg-background-2 flex flex-col">
          <span className="font-mono text-[10px] uppercase text-muted tracking-widest">Matrix Score</span>
          <span className="font-mono text-2xl font-bold text-primary">{score.toLocaleString()}</span>
        </div>
        <div className="p-3 border border-border bg-background-2 flex flex-col">
          <span className="font-mono text-[10px] uppercase text-muted tracking-widest">Combo</span>
          <span className="font-mono text-2xl font-bold text-amber-400">{combo}x</span>
        </div>
        <div className="p-3 border border-border bg-background-2 flex flex-col">
          <span className="font-mono text-[10px] uppercase text-muted tracking-widest">Speed Tier</span>
          <span className="font-mono text-2xl font-bold text-foreground">TIER {level}</span>
        </div>
        <div className="p-3 border border-border bg-background-2 flex flex-col">
          <span className="font-mono text-[10px] uppercase text-muted tracking-widest">Codes Cleared</span>
          <span className="font-mono text-2xl font-bold text-foreground">{numbersTyped}</span>
        </div>
        <div className="p-3 border border-border bg-background-2 flex flex-col col-span-2 sm:col-span-1">
          <span className="font-mono text-[10px] uppercase text-muted tracking-widest mb-1">Lives</span>
          <div className="flex items-center gap-1.5 mt-0.5">
            {[1, 2, 3].map(i => (
              <Heart
                key={i}
                className={`w-5 h-5 transition-all ${
                  i <= lives
                    ? "text-red-500 fill-red-500 scale-100"
                    : "text-border/40 fill-none scale-90"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Number Matrix Arena */}
      <div
        ref={containerRef}
        onClick={() => inputRef.current?.focus()}
        className="relative w-full h-[520px] border border-border bg-[#090B09] overflow-hidden select-none cursor-crosshair shadow-2xl"
        style={{
          backgroundImage: `
            linear-gradient(rgba(216, 255, 62, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(216, 255, 62, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: "30px 30px"
        }}
      >
        {/* Falling Numbers */}
        {fallingNumbers.map(n => {
          const isTargeted = inputVal.length > 0 && n.value.startsWith(inputVal);
          return (
            <div
              key={n.id}
              className={`absolute font-mono text-base font-bold tracking-widest px-3 py-1 border transition-all ${
                n.popped
                  ? "scale-150 opacity-0 bg-primary text-background border-primary duration-200"
                  : isTargeted
                  ? "border-primary bg-black/90 text-primary shadow-[0_0_15px_rgba(216,255,62,0.5)]"
                  : "border-border/80 bg-background-2 text-foreground shadow"
              }`}
              style={{
                left: `${n.x}px`,
                top: `${n.y}px`,
              }}
            >
              {isTargeted ? (
                <>
                  <span className="text-primary underline">{n.value.substring(0, inputVal.length)}</span>
                  <span className="text-foreground">{n.value.substring(inputVal.length)}</span>
                </>
              ) : (
                n.value
              )}
            </div>
          );
        })}

        {/* Start Overlay */}
        {!isPlaying && !isGameOver && (
          <div className="absolute inset-0 bg-background/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-40">
            <div className="w-16 h-16 rounded-full border border-primary/40 bg-primary/10 flex items-center justify-center mb-6">
              <Binary className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-tight uppercase mb-3">Number Matrix</h2>
            <p className="text-muted text-sm max-w-md mb-8 leading-relaxed">
              Rapid numerical input challenge. Train your number row and numpad touch typing reflexes as numerical streams descent through the matrix.
            </p>
            <button
              onClick={startGame}
              className="px-8 py-3.5 bg-primary text-background font-mono text-xs uppercase tracking-widest font-bold hover:bg-primary/90 transition-transform active:scale-95 shadow-[0_0_20px_rgba(216,255,62,0.3)]"
            >
              Initialize Stream (Press Enter)
            </button>
          </div>
        )}

        {/* Game Over Overlay */}
        {isGameOver && (
          <div className="absolute inset-0 bg-background/95 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-40">
            <div className="w-16 h-16 rounded-full border border-destructive/40 bg-destructive/10 flex items-center justify-center mb-4 text-destructive">
              <Award className="w-8 h-8" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-tight uppercase mb-2 text-destructive">
              Matrix Overload
            </h2>
            <p className="text-muted text-xs uppercase tracking-widest font-mono mb-8">
              Numerical integrity compromised.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-sm w-full mb-8">
              <div className="p-3 border border-border bg-background-2 text-center">
                <span className="block font-mono text-[10px] uppercase text-muted">Final Score</span>
                <span className="font-mono text-xl font-bold text-primary">{score.toLocaleString()}</span>
              </div>
              <div className="p-3 border border-border bg-background-2 text-center">
                <span className="block font-mono text-[10px] uppercase text-muted">Codes Cleared</span>
                <span className="font-mono text-xl font-bold text-foreground">{numbersTyped}</span>
              </div>
              <div className="p-3 border border-border bg-background-2 text-center col-span-2 sm:col-span-1">
                <span className="block font-mono text-[10px] uppercase text-muted">Max Tier</span>
                <span className="font-mono text-xl font-bold text-foreground">TIER {level}</span>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={startGame}
                className="px-8 py-3.5 bg-primary text-background font-mono text-xs uppercase tracking-widest font-bold hover:bg-primary/90 transition-transform active:scale-95"
              >
                Retry Matrix (Shift+Enter)
              </button>
              <Link
                href="/games"
                className="px-6 py-3.5 border border-border bg-background-2 font-mono text-xs uppercase tracking-widest text-foreground hover:border-primary transition-colors"
              >
                Arcade Menu
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Input Dock */}
      <div className="mt-4 p-4 border border-border bg-background-2 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Hash className="w-5 h-5 text-primary shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={inputVal}
            onChange={handleInputChange}
            disabled={!isPlaying}
            placeholder={isPlaying ? "Type numbers via numpad or top row..." : "Start matrix to begin..."}
            className="w-full sm:w-80 px-4 py-2.5 bg-background border border-border text-foreground placeholder:text-muted/60 font-mono text-sm tracking-widest focus:outline-none focus:border-primary transition-colors disabled:opacity-50"
            autoFocus
          />
        </div>

        <div className="font-mono text-[11px] text-muted tracking-wider hidden sm:block">
          RECOMMENDED: Utilize your right-hand Numpad for maximum velocity!
        </div>
      </div>
    </div>
  );
}
