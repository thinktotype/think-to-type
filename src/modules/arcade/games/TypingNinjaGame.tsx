import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { Swords, Heart, Zap, Award } from "lucide-react";
import { sound } from "@/lib/sound";
import { ArcadeStageFrame } from "@/modules/arcade/ArcadeStageFrame";

interface FallingWord {
  id: number;
  word: string;
  x: number;
  y: number;
  speed: number;
  sliced?: boolean;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  color: string;
}

interface Slash {
  id: number;
  x: number;
  y: number;
  angle: number;
}

const EASY_WORDS = [
  "blade", "slash", "swift", "strike", "cut", "edge", "steel", "dash", 
  "fast", "jump", "dodge", "sharp", "rush", "wind", "shadow", "focus",
  "honor", "zen", "flame", "smoke", "silent", "quick", "iron", "claw"
];

const MEDIUM_WORDS = [
  "katana", "shinobi", "warrior", "precision", "stealth", "velocity", 
  "assassin", "mastery", "reflex", "acrobatic", "lightning", "shuriken",
  "discipline", "phantom", "whirlwind", "tempest", "ambush", "scroll"
];

const HARD_WORDS = [
  "decapitate", "relentless", "invincible", "devastation", "execution", 
  "legendary", "subterfuge", "cataclysmic", "unyielding", "omnipotent",
  "insurmountable", "supernatural", "unstoppable", "shadowmaster"
];

export default function TypingNinjaGame() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(3);
  const [wordsSliced, setWordsSliced] = useState(0);
  const [inputVal, setInputVal] = useState("");
  
  const [fallingWords, setFallingWords] = useState<FallingWord[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [slashes, setSlashes] = useState<Slash[]>([]);
  const [comboAlert, setComboAlert] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const wordsRef = useRef<FallingWord[]>([]);
  const livesRef = useRef(3);
  const levelRef = useRef(1);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const isPlayingRef = useRef(false);

  // Sync refs
  wordsRef.current = fallingWords;
  livesRef.current = lives;
  levelRef.current = level;
  scoreRef.current = score;
  comboRef.current = combo;
  isPlayingRef.current = isPlaying;

  const toggleSound = () => {
    sound.enabled = !soundEnabled;
    setSoundEnabled(!soundEnabled);
  };

  const getWordPool = useCallback(() => {
    if (levelRef.current <= 2) return EASY_WORDS;
    if (levelRef.current <= 4) return [...EASY_WORDS, ...MEDIUM_WORDS];
    return [...MEDIUM_WORDS, ...HARD_WORDS];
  }, []);

  const spawnWord = useCallback(() => {
    if (!isPlayingRef.current || !containerRef.current) return;
    const pool = getWordPool();
    const word = pool[Math.floor(Math.random() * pool.length)];

    // avoid duplicate word active on screen
    if (wordsRef.current.some(w => w.word.toLowerCase() === word.toLowerCase() && !w.sliced)) {
      return;
    }

    const rect = containerRef.current.getBoundingClientRect();
    const maxX = Math.max(100, rect.width - 160);
    const x = Math.floor(Math.random() * maxX) + 40;
    const baseSpeed = 0.8 + levelRef.current * 0.25;

    const newWord: FallingWord = {
      id: Date.now() + Math.random(),
      word,
      x,
      y: 10,
      speed: baseSpeed + Math.random() * 0.4,
    };

    setFallingWords(prev => [...prev, newWord]);
  }, [getWordPool]);

  // Game start
  const startGame = () => {
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setLevel(1);
    setLives(3);
    setWordsSliced(0);
    setInputVal("");
    setFallingWords([]);
    setParticles([]);
    setSlashes([]);
    setIsGameOver(false);
    setIsPlaying(true);
    isPlayingRef.current = true;
    livesRef.current = 3;
    scoreRef.current = 0;
    comboRef.current = 0;
    levelRef.current = 1;

    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
  };

  // Trigger slash visual & sound
  const triggerSlash = (x: number, y: number) => {
    sound.playSlice();
    const slashId = Date.now();
    const angle = (Math.random() - 0.5) * 60;
    setSlashes(prev => [...prev, { id: slashId, x, y, angle }]);
    setTimeout(() => {
      setSlashes(prev => prev.filter(s => s.id !== slashId));
    }, 300);

    // Particles
    const colors = ["#F26430", "#FFFFFF", "#FF5555", "#F59E0B"];
    const newParticles: Particle[] = [];
    for (let i = 0; i < 10; i++) {
      newParticles.push({
        id: Date.now() + i,
        x,
        y,
        tx: (Math.random() - 0.5) * 160,
        ty: (Math.random() - 0.5) * 160,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
    setParticles(prev => [...prev, ...newParticles]);
    setTimeout(() => {
      setParticles(prev => prev.filter(p => !newParticles.some(np => np.id === p.id)));
    }, 500);
  };

  // Lose life
  const handleMissWord = (wordId: number) => {
    sound.playError();
    setFallingWords(prev => prev.filter(w => w.id !== wordId));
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

  // Typing handler
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.trim().toLowerCase();
    setInputVal(e.target.value);

    // Check if typed value matches any word
    const matchedIdx = wordsRef.current.findIndex(
      w => !w.sliced && w.word.toLowerCase() === val
    );

    if (matchedIdx !== -1) {
      const target = wordsRef.current[matchedIdx];
      triggerSlash(target.x + 40, target.y + 15);

      const newCombo = comboRef.current + 1;
      setCombo(newCombo);
      comboRef.current = newCombo;
      setMaxCombo(prev => Math.max(prev, newCombo));

      if (newCombo >= 3 && newCombo % 3 === 0) {
        sound.playCombo(newCombo);
        setComboAlert(`${newCombo}X COMBO!`);
        setTimeout(() => setComboAlert(null), 1000);
      } else {
        sound.playSuccess();
      }

      const pointsEarned = 100 * levelRef.current + newCombo * 25;
      setScore(prev => prev + pointsEarned);
      setWordsSliced(prev => {
        const nextSliced = prev + 1;
        // Level up every 10 words
        if (nextSliced % 10 === 0) {
          setLevel(lvl => {
            const nextLvl = lvl + 1;
            levelRef.current = nextLvl;
            sound.playLevelUp();
            return nextLvl;
          });
        }
        return nextSliced;
      });

      // Mark sliced
      setFallingWords(prev =>
        prev.map(w => (w.id === target.id ? { ...w, sliced: true } : w))
      );

      // Clean up after slice anim
      setTimeout(() => {
        setFallingWords(prev => prev.filter(w => w.id !== target.id));
      }, 300);

      setInputVal("");
    }
  };

  // Main animation / movement loop
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      if (!containerRef.current || !isPlayingRef.current) return;
      const height = containerRef.current.clientHeight;

      setFallingWords(prev => {
        const updated: FallingWord[] = [];
        for (const w of prev) {
          if (w.sliced) {
            updated.push(w);
            continue;
          }
          const nextY = w.y + w.speed * 2.2;
          if (nextY >= height - 70) {
            // Word reached bottom
            handleMissWord(w.id);
          } else {
            updated.push({ ...w, y: nextY });
          }
        }
        return updated;
      });
    }, 33); // ~30 fps

    return () => clearInterval(interval);
  }, [isPlaying]);

  // Spawner loop
  useEffect(() => {
    if (!isPlaying) return;
    const spawnRate = Math.max(900, 2400 - level * 220);
    const timer = setInterval(() => {
      spawnWord();
    }, spawnRate);

    return () => clearInterval(timer);
  }, [isPlaying, level, spawnWord]);

  // Key shortcut to restart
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
      title="Typing Ninja"
      category="Reflex"
      icon={<Swords className="w-4 h-4" />}
      soundEnabled={soundEnabled}
      onToggleSound={toggleSound}
      onRestart={startGame}
      restartLabel="Restart (Shift+Enter)"
      hudItems={[
        { label: "Score", value: score.toLocaleString(), tone: "cobalt" },
        { label: "Combo", value: `${combo}x`, tone: "amber" },
        { label: "Rank / Level", value: `LVL ${level}` },
        { label: "Words Sliced", value: wordsSliced },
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
            <Zap className="w-5 h-5 text-[#60A5FA] shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={inputVal}
              onChange={handleInputChange}
              disabled={!isPlaying}
              placeholder={isPlaying ? "Type words to slice them..." : "Press Enter or click Enter Dojo to begin..."}
              className="w-full sm:w-96 px-4 py-2.5 rounded-xl bg-[#0B0E14] border border-white/15 text-[#F6EDD6] placeholder:text-[#EAE0C4]/45 font-mono text-sm tracking-wider focus:outline-none focus:border-[#60A5FA] transition-colors disabled:opacity-50"
              autoFocus
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
            <span className="font-mono text-[11px] text-[#EAE0C4]/60 tracking-wider hidden md:block">
              Type matching words before they reach the danger zone
            </span>
            {!isPlaying && !isGameOver && (
              <button
                type="button"
                onClick={startGame}
                className="px-5 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFDF7] font-mono text-xs uppercase tracking-wider font-bold transition-colors cursor-pointer"
              >
                Enter Dojo
              </button>
            )}
          </div>
        </div>
      }
    >
      {/* Main Play Arena */}
      <div
        ref={containerRef}
        onClick={() => inputRef.current?.focus()}
        className="relative flex-1 min-h-0 w-full rounded-2xl border border-white/10 bg-[#121620] overflow-hidden select-none cursor-crosshair shadow-2xl"
        style={{
          backgroundImage: `
            radial-gradient(ellipse at 50% 100%, rgba(37, 99, 235, 0.12) 0%, transparent 65%),
            linear-gradient(to right, rgba(255, 255, 255, 0.03) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: "100% 100%, 40px 40px, 40px 40px",
        }}
      >
        {/* Combo Alert Overlay */}
        {comboAlert && (
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 pointer-events-none animate-bounce font-mono text-3xl font-extrabold text-[#F4D35E] drop-shadow-[0_0_20px_rgba(244,211,94,0.75)] z-30">
            {comboAlert}
          </div>
        )}

        {/* Katana Slashes */}
        {slashes.map((s) => (
          <div
            key={s.id}
            className="absolute pointer-events-none z-20 h-0.5 bg-gradient-to-r from-transparent via-[#FF6B2B] to-white shadow-[0_0_15px_#FF6B2B]"
            style={{
              left: `${s.x - 80}px`,
              top: `${s.y}px`,
              width: "160px",
              transform: `rotate(${s.angle}deg)`,
              transition: "opacity 0.3s ease-out",
            }}
          />
        ))}

        {/* Slice Particles */}
        {particles.map((p) => (
          <div
            key={p.id}
            className="absolute rounded-full pointer-events-none z-20 transition-all duration-500 ease-out"
            style={{
              left: `${p.x}px`,
              top: `${p.y}px`,
              width: "5px",
              height: "5px",
              backgroundColor: p.color,
              boxShadow: `0 0 8px ${p.color}`,
              transform: `translate(${p.tx}px, ${p.ty}px) scale(0)`,
            }}
          />
        ))}

        {/* Falling Words */}
        {fallingWords.map((w) => {
          const isTargeted = inputVal.length > 0 && w.word.toLowerCase().startsWith(inputVal.toLowerCase());
          return (
            <div
              key={w.id}
              className={`absolute font-mono text-sm tracking-wider px-3 py-1.5 rounded-lg border transition-all ${
                w.sliced
                  ? "scale-125 opacity-0 text-[#FF6B2B] border-[#FF6B2B] bg-[#FF6B2B]/20 duration-300"
                  : isTargeted
                  ? "border-[#60A5FA] text-[#60A5FA] bg-black/85 shadow-[0_0_15px_rgba(96,165,250,0.45)]"
                  : "border-white/20 text-[#F6EDD6] bg-[#181D29]/95 shadow-md"
              }`}
              style={{
                left: `${w.x}px`,
                top: `${w.y}px`,
              }}
            >
              {isTargeted ? (
                <>
                  <span className="text-[#60A5FA] underline font-bold">
                    {w.word.substring(0, inputVal.length)}
                  </span>
                  <span className="text-[#F6EDD6]">{w.word.substring(inputVal.length)}</span>
                </>
              ) : (
                w.word
              )}
            </div>
          );
        })}

        {/* Floor danger line */}
        <div className="absolute bottom-10 left-0 w-full h-[1px] border-b border-dashed border-red-500/45 pointer-events-none flex items-center justify-end px-4">
          <span className="font-mono text-[9px] uppercase tracking-widest text-red-400/75">
            Danger Zone // Ground Zero
          </span>
        </div>

        {/* Start Overlay */}
        {!isPlaying && !isGameOver && (
          <div className="absolute inset-0 bg-[#0B0E14]/90 backdrop-blur-sm flex flex-col items-center justify-center p-5 text-center z-40 overflow-y-auto">
            <div className="w-14 h-14 rounded-2xl border border-[#60A5FA]/40 bg-[#2563EB]/20 flex items-center justify-center mb-4">
              <Swords className="w-7 h-7 text-[#60A5FA]" />
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight uppercase mb-2">Typing Ninja</h2>
            <p className="text-[#EAE0C4]/75 text-sm max-w-md mb-6 leading-relaxed">
              Slice incoming words before they strike the ground. Build combos for massive point multipliers.
            </p>
            <button
              type="button"
              onClick={startGame}
              className="px-8 py-3.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFDF7] font-mono text-xs uppercase tracking-widest font-bold transition-transform active:scale-95 shadow-xl cursor-pointer"
            >
              Enter Dojo (Press Enter)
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
              Mission Failed
            </h2>
            <p className="text-[#EAE0C4]/70 text-xs uppercase tracking-widest font-mono mb-5">
              Your blade wavered. Practice sharpens the master.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-lg w-full mb-6">
              <div className="p-3 rounded-xl border border-white/10 bg-white/[0.04]">
                <span className="block font-mono text-[10px] uppercase text-[#EAE0C4]/60">Final Score</span>
                <span className="font-mono text-lg font-bold text-[#60A5FA]">{score.toLocaleString()}</span>
              </div>
              <div className="p-3 rounded-xl border border-white/10 bg-white/[0.04]">
                <span className="block font-mono text-[10px] uppercase text-[#EAE0C4]/60">Words Sliced</span>
                <span className="font-mono text-lg font-bold text-[#F6EDD6]">{wordsSliced}</span>
              </div>
              <div className="p-3 rounded-xl border border-white/10 bg-white/[0.04]">
                <span className="block font-mono text-[10px] uppercase text-[#EAE0C4]/60">Max Combo</span>
                <span className="font-mono text-lg font-bold text-[#F4D35E]">{maxCombo}x</span>
              </div>
              <div className="p-3 rounded-xl border border-white/10 bg-white/[0.04]">
                <span className="block font-mono text-[10px] uppercase text-[#EAE0C4]/60">Level</span>
                <span className="font-mono text-lg font-bold text-[#F6EDD6]">LVL {level}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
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
      </div>
    </ArcadeStageFrame>
  );
}
