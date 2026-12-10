import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { Hash, Binary, Heart, Award } from "lucide-react";
import { sound } from "@/lib/sound";
import { ArcadeStageFrame } from "@/modules/arcade/ArcadeStageFrame";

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
    <ArcadeStageFrame
      title="Number Matrix"
      category="Numbers"
      icon={<Binary className="w-4 h-4" />}
      soundEnabled={soundEnabled}
      onToggleSound={toggleSound}
      onRestart={startGame}
      restartLabel="Start Matrix (Shift+Enter)"
      hudItems={[
        { label: "Matrix Score", value: score.toLocaleString(), tone: "cobalt" },
        { label: "Combo", value: `${combo}x`, tone: "amber" },
        { label: "Speed Tier", value: `TIER ${level}` },
        { label: "Codes Cleared", value: numbersTyped },
        {
          label: "Lives",
          value: (
            <div className="flex items-center gap-1.5 py-0.5">
              {[1, 2, 3].map((i) => (
                <Heart
                  key={i}
                  className={`w-4 h-4 transition-all ${
                    i <= lives
                      ? "text-red-500 fill-red-500 scale-100"
                      : "text-white/20 fill-none scale-90"
                  }`}
                />
              ))}
            </div>
          ),
        },
      ]}
      bottomDock={
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Hash className="w-5 h-5 text-[#60A5FA] shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={inputVal}
              onChange={handleInputChange}
              disabled={!isPlaying}
              placeholder={isPlaying ? "Type numbers via numpad or top row..." : "Press Enter or click Initialize Stream..."}
              className="w-full sm:w-80 px-4 py-2.5 rounded-xl bg-[#0B0E14] border border-white/15 text-[#F6EDD6] placeholder:text-[#EAE0C4]/45 font-mono text-sm tracking-widest focus:outline-none focus:border-[#60A5FA] transition-colors disabled:opacity-50"
              autoFocus
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
            <span className="font-mono text-[11px] text-[#EAE0C4]/60 tracking-wider hidden md:block">
              Utilize your right-hand Numpad for maximum velocity
            </span>
            {!isPlaying && !isGameOver && (
              <button
                type="button"
                onClick={startGame}
                className="px-5 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFDF7] font-mono text-xs uppercase tracking-wider font-bold transition-colors cursor-pointer"
              >
                Initialize Stream
              </button>
            )}
          </div>
        </div>
      }
    >
      {/* Number Matrix Arena */}
      <div
        ref={containerRef}
        onClick={() => inputRef.current?.focus()}
        className="relative flex-1 min-h-0 w-full rounded-2xl border border-white/10 bg-[#090D11] overflow-hidden select-none cursor-crosshair shadow-2xl"
        style={{
          backgroundImage: `
            linear-gradient(rgba(96, 165, 250, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(96, 165, 250, 0.05) 1px, transparent 1px)
          `,
          backgroundSize: "30px 30px",
        }}
      >
        {/* Falling Numbers */}
        {fallingNumbers.map((n) => {
          const isTargeted = inputVal.length > 0 && n.value.startsWith(inputVal);
          return (
            <div
              key={n.id}
              className={`absolute font-mono text-base font-bold tracking-widest px-3 py-1 rounded-lg border transition-all ${
                n.popped
                  ? "scale-150 opacity-0 bg-[#2563EB] text-white border-[#60A5FA] duration-200"
                  : isTargeted
                  ? "border-[#60A5FA] bg-black/90 text-[#60A5FA] shadow-[0_0_15px_rgba(96,165,250,0.5)]"
                  : "border-white/20 bg-[#141824] text-[#F6EDD6] shadow"
              }`}
              style={{
                left: `${n.x}px`,
                top: `${n.y}px`,
              }}
            >
              {isTargeted ? (
                <>
                  <span className="text-[#60A5FA] underline">{n.value.substring(0, inputVal.length)}</span>
                  <span className="text-[#F6EDD6]">{n.value.substring(inputVal.length)}</span>
                </>
              ) : (
                n.value
              )}
            </div>
          );
        })}

        {/* Start Overlay */}
        {!isPlaying && !isGameOver && (
          <div className="absolute inset-0 bg-[#0B0E14]/90 backdrop-blur-sm flex flex-col items-center justify-center p-5 text-center z-40 overflow-y-auto">
            <div className="w-14 h-14 rounded-2xl border border-[#60A5FA]/40 bg-[#2563EB]/20 flex items-center justify-center mb-4">
              <Binary className="w-7 h-7 text-[#60A5FA]" />
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight uppercase mb-2">Number Matrix</h2>
            <p className="text-[#EAE0C4]/75 text-sm max-w-md mb-6 leading-relaxed">
              Train your number row and numpad touch-typing reflexes as numerical code streams descend through the matrix.
            </p>
            <button
              type="button"
              onClick={startGame}
              className="px-8 py-3.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFDF7] font-mono text-xs uppercase tracking-widest font-bold transition-transform active:scale-95 shadow-xl cursor-pointer"
            >
              Initialize Stream (Press Enter)
            </button>
          </div>
        )}

        {/* Game Over Overlay */}
        {isGameOver && (
          <div className="absolute inset-0 bg-[#0B0E14]/95 backdrop-blur-md flex flex-col items-center justify-center p-5 text-center z-40 overflow-y-auto">
            <div className="w-14 h-14 rounded-2xl border border-red-500/40 bg-red-500/15 flex items-center justify-center mb-3 text-red-400">
              <Award className="w-7 h-7" />
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight uppercase mb-1 text-red-400">
              Matrix Overload
            </h2>
            <p className="text-[#EAE0C4]/70 text-xs uppercase tracking-widest font-mono mb-5">
              Numerical integrity compromised.
            </p>

            <div className="grid grid-cols-3 gap-3 max-w-sm w-full mb-6">
              <div className="p-3 rounded-xl border border-white/10 bg-white/[0.04]">
                <span className="block font-mono text-[10px] uppercase text-[#EAE0C4]/60">Final Score</span>
                <span className="font-mono text-lg font-bold text-[#60A5FA]">{score.toLocaleString()}</span>
              </div>
              <div className="p-3 rounded-xl border border-white/10 bg-white/[0.04]">
                <span className="block font-mono text-[10px] uppercase text-[#EAE0C4]/60">Cleared</span>
                <span className="font-mono text-lg font-bold text-[#F6EDD6]">{numbersTyped}</span>
              </div>
              <div className="p-3 rounded-xl border border-white/10 bg-white/[0.04]">
                <span className="block font-mono text-[10px] uppercase text-[#EAE0C4]/60">Max Tier</span>
                <span className="font-mono text-lg font-bold text-[#F6EDD6]">TIER {level}</span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={startGame}
                className="px-7 py-3 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFDF7] font-mono text-xs uppercase tracking-widest font-bold transition-transform active:scale-95 cursor-pointer"
              >
                Retry Matrix (Shift+Enter)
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
      </div>
    </ArcadeStageFrame>
  );
}
