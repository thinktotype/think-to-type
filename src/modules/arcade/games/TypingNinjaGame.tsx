import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Volume2, VolumeX, RotateCcw, Swords, Heart, Zap, Award } from "lucide-react";
import { sound } from "@/lib/sound";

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
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      {/* Top Bar Navigation & Controls */}
      <div className="flex items-center justify-between mb-6">
        <Link
          to="/games"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Exit Arcade
        </Link>
        <div className="flex items-center gap-4">
          <button
            onClick={toggleSound}
            className="p-2 border border-border bg-background-2 hover:border-primary text-muted hover:text-foreground transition-colors"
            title={soundEnabled ? "Mute Sound" : "Enable Sound"}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-primary" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            onClick={startGame}
            className="inline-flex items-center gap-2 px-4 py-2 border border-border bg-background-2 hover:border-primary font-mono text-xs uppercase tracking-widest text-foreground transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Restart (Shift+Enter)
          </button>
        </div>
      </div>

      {/* Game HUD Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-4">
        <div className="p-3 border border-border bg-background-2 flex flex-col">
          <span className="font-mono text-[10px] uppercase text-muted tracking-widest">Score</span>
          <span className="font-mono text-2xl font-bold text-primary">{score.toLocaleString()}</span>
        </div>
        <div className="p-3 border border-border bg-background-2 flex flex-col">
          <span className="font-mono text-[10px] uppercase text-muted tracking-widest">Combo</span>
          <span className="font-mono text-2xl font-bold text-amber-400">{combo}x</span>
        </div>
        <div className="p-3 border border-border bg-background-2 flex flex-col">
          <span className="font-mono text-[10px] uppercase text-muted tracking-widest">Rank / Level</span>
          <span className="font-mono text-2xl font-bold text-foreground">LVL {level}</span>
        </div>
        <div className="p-3 border border-border bg-background-2 flex flex-col">
          <span className="font-mono text-[10px] uppercase text-muted tracking-widest">Words Sliced</span>
          <span className="font-mono text-2xl font-bold text-foreground">{wordsSliced}</span>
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

      {/* Main Play Arena */}
      <div
        ref={containerRef}
        onClick={() => inputRef.current?.focus()}
        className="relative w-full h-[520px] rounded-2xl border border-border bg-background-2 overflow-hidden select-none cursor-crosshair shadow-2xl"
        style={{
          backgroundImage: `
            radial-gradient(ellipse at 50% 100%, rgba(242, 100, 48, 0.05) 0%, transparent 60%),
            linear-gradient(to right, rgba(255, 255, 255, 0.02) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.02) 1px, transparent 1px)
          `,
          backgroundSize: "100% 100%, 40px 40px, 40px 40px"
        }}
      >
        {/* Combo Alert Overlay */}
        {comboAlert && (
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 pointer-events-none animate-bounce font-mono text-3xl font-extrabold text-[#F26430] drop-shadow-[0_0_20px_rgba(242, 100, 48,0.8)] z-30">
            {comboAlert}
          </div>
        )}

        {/* Katana Slashes */}
        {slashes.map(s => (
          <div
            key={s.id}
            className="absolute pointer-events-none z-20 h-0.5 bg-gradient-to-r from-transparent via-[#F26430] to-white shadow-[0_0_15px_#F26430]"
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
        {particles.map(p => (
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
        {fallingWords.map(w => {
          const isTargeted = inputVal.length > 0 && w.word.toLowerCase().startsWith(inputVal.toLowerCase());
          return (
            <div
              key={w.id}
              className={`absolute font-mono text-sm tracking-wider px-3 py-1.5 rounded border transition-all ${
                w.sliced
                  ? "scale-125 opacity-0 text-[#F26430] border-[#F26430] bg-[#F26430]/20 duration-300"
                  : isTargeted
                  ? "border-[#F26430] text-[#F26430] bg-black/80 shadow-[0_0_15px_rgba(242, 100, 48,0.4)]"
                  : "border-border/80 text-foreground bg-background-2/90 shadow-md"
              }`}
              style={{
                left: `${w.x}px`,
                top: `${w.y}px`,
              }}
            >
              {isTargeted ? (
                <>
                  <span className="text-[#F26430] underline font-bold">
                    {w.word.substring(0, inputVal.length)}
                  </span>
                  <span className="text-foreground">{w.word.substring(inputVal.length)}</span>
                </>
              ) : (
                w.word
              )}
            </div>
          );
        })}

        {/* Floor danger line */}
        <div className="absolute bottom-12 left-0 w-full h-[1px] bg-red-500/30 dashed border-b border-dashed border-red-500/40 pointer-events-none flex items-center justify-end px-4">
          <span className="font-mono text-[9px] uppercase tracking-widest text-red-500/60">Danger Zone // Ground Zero</span>
        </div>

        {/* Start Overlay */}
        {!isPlaying && !isGameOver && (
          <div className="absolute inset-0 bg-background/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-40">
            <div className="w-16 h-16 rounded-full border border-primary/40 bg-primary/10 flex items-center justify-center mb-6">
              <Swords className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-tight uppercase mb-3">Typing Ninja</h2>
            <p className="text-muted text-sm max-w-md mb-8 leading-relaxed">
              Slice incoming words before they strike the ground. Build combos for massive point multipliers. Focus your strikes and let no word escape!
            </p>
            <button
              onClick={startGame}
              className="px-8 py-3.5 bg-primary text-background font-mono text-xs uppercase tracking-widest font-bold hover:bg-primary/90 transition-transform active:scale-95 shadow-[0_0_20px_rgba(242, 100, 48,0.3)]"
            >
              Enter Dojo (Press Enter)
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
              Mission Failed
            </h2>
            <p className="text-muted text-xs uppercase tracking-widest font-mono mb-8">
              Your blade wavered. Practice sharpens the master.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-lg w-full mb-8">
              <div className="p-4 border border-border bg-background-2">
                <span className="block font-mono text-[10px] uppercase text-muted tracking-widest">Final Score</span>
                <span className="font-mono text-xl font-bold text-primary">{score.toLocaleString()}</span>
              </div>
              <div className="p-4 border border-border bg-background-2">
                <span className="block font-mono text-[10px] uppercase text-muted tracking-widest">Words Sliced</span>
                <span className="font-mono text-xl font-bold text-foreground">{wordsSliced}</span>
              </div>
              <div className="p-4 border border-border bg-background-2">
                <span className="block font-mono text-[10px] uppercase text-muted tracking-widest">Max Combo</span>
                <span className="font-mono text-xl font-bold text-amber-400">{maxCombo}x</span>
              </div>
              <div className="p-4 border border-border bg-background-2">
                <span className="block font-mono text-[10px] uppercase text-muted tracking-widest">Level Reached</span>
                <span className="font-mono text-xl font-bold text-foreground">LVL {level}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                onClick={startGame}
                className="px-8 py-3.5 bg-primary text-background font-mono text-xs uppercase tracking-widest font-bold hover:bg-primary/90 transition-transform active:scale-95"
              >
                Play Again (Shift+Enter)
              </button>
              <Link
                to="/games"
                className="px-6 py-3.5 border border-border bg-background-2 font-mono text-xs uppercase tracking-widest text-foreground hover:border-primary transition-colors"
              >
                Arcade Menu
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Typing Input Dock */}
      <div className="mt-4 p-4 border border-border bg-background-2 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Zap className="w-5 h-5 text-primary shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={inputVal}
            onChange={handleInputChange}
            disabled={!isPlaying}
            placeholder={isPlaying ? "Type words to slice them..." : "Start the game to begin typing..."}
            className="w-full sm:w-96 px-4 py-2.5 bg-background border border-border text-foreground placeholder:text-muted/60 font-mono text-sm tracking-wider focus:outline-none focus:border-primary transition-colors disabled:opacity-50"
            autoFocus
          />
        </div>

        <div className="font-mono text-[11px] text-muted tracking-wider hidden sm:block">
          PRO TIP: Type instantly when words appear to maintain your combo multiplier!
        </div>
      </div>
    </div>
  );
}
