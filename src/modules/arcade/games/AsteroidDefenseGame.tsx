import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { Shield, Rocket, Flame, Crosshair } from "lucide-react";
import { sound } from "@/lib/sound";
import { ArcadeStageFrame } from "@/modules/arcade/ArcadeStageFrame";

interface Asteroid {
  id: number;
  word: string;
  x: number;
  y: number;
  size: number;
  speed: number;
  destroyed?: boolean;
}

interface LaserBolt {
  id: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
}

interface Debris {
  id: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  size: number;
}

const ASTEROID_WORDS = [
  "meteor", "orbit", "planet", "comet", "plasma", "nebula", "galaxy", 
  "gravity", "quasar", "pulsar", "cosmos", "vortex", "stellar", "titan", 
  "eclipse", "fusion", "quantum", "solaris", "neutron", "apogee", 
  "zenith", "hyperdrive", "supernova", "interstellar", "singularity"
];

export default function AsteroidDefenseGame() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [score, setScore] = useState(0);
  const [wave, setWave] = useState(1);
  const [shield, setShield] = useState(100);
  const [destroyedCount, setDestroyedCount] = useState(0);
  const [inputVal, setInputVal] = useState("");

  const [asteroids, setAsteroids] = useState<Asteroid[]>([]);
  const [lasers, setLasers] = useState<LaserBolt[]>([]);
  const [debris, setDebris] = useState<Debris[]>([]);
  const [turretAngle, setTurretAngle] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const asteroidsRef = useRef<Asteroid[]>([]);
  const shieldRef = useRef(100);
  const waveRef = useRef(1);
  const isPlayingRef = useRef(false);

  asteroidsRef.current = asteroids;
  shieldRef.current = shield;
  waveRef.current = wave;
  isPlayingRef.current = isPlaying;

  const toggleSound = () => {
    sound.enabled = !soundEnabled;
    setSoundEnabled(!soundEnabled);
  };

  const spawnAsteroid = useCallback(() => {
    if (!isPlayingRef.current || !containerRef.current) return;
    const word = ASTEROID_WORDS[Math.floor(Math.random() * ASTEROID_WORDS.length)];

    if (asteroidsRef.current.some(a => a.word.toLowerCase() === word.toLowerCase() && !a.destroyed)) {
      return;
    }

    const rect = containerRef.current.getBoundingClientRect();
    const maxX = Math.max(100, rect.width - 180);
    const x = Math.floor(Math.random() * maxX) + 40;
    const baseSpeed = 0.5 + waveRef.current * 0.18;

    const newAsteroid: Asteroid = {
      id: Date.now() + Math.random(),
      word,
      x,
      y: 10,
      size: 45 + Math.random() * 20,
      speed: baseSpeed + Math.random() * 0.3,
    };

    setAsteroids(prev => [...prev, newAsteroid]);
  }, []);

  const startGame = () => {
    setScore(0);
    setWave(1);
    setShield(100);
    setDestroyedCount(0);
    setInputVal("");
    setAsteroids([]);
    setLasers([]);
    setDebris([]);
    setIsGameOver(false);
    setIsPlaying(true);
    isPlayingRef.current = true;
    shieldRef.current = 100;
    waveRef.current = 1;

    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const fireTurretAt = (targetX: number, targetY: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const cannonX = rect.width / 2;
    const cannonY = rect.height - 40;

    // Calculate angle in degrees
    const dx = targetX - cannonX;
    const dy = targetY - cannonY;
    const angleRad = Math.atan2(dy, dx);
    const angleDeg = (angleRad * 180) / Math.PI + 90;
    setTurretAngle(angleDeg);

    sound.playLaser();

    const laserId = Date.now();
    setLasers(prev => [...prev, { id: laserId, startX: cannonX, startY: cannonY, targetX, targetY }]);
    setTimeout(() => {
      setLasers(prev => prev.filter(l => l.id !== laserId));
    }, 180);

    // Explosive debris
    sound.playExplosion();
    const newDebris: Debris[] = [];
    for (let i = 0; i < 12; i++) {
      newDebris.push({
        id: Date.now() + i,
        x: targetX,
        y: targetY,
        tx: (Math.random() - 0.5) * 140,
        ty: (Math.random() - 0.5) * 140,
        size: Math.random() * 6 + 3,
      });
    }
    setDebris(prev => [...prev, ...newDebris]);
    setTimeout(() => {
      setDebris(prev => prev.filter(d => !newDebris.some(nd => nd.id === d.id)));
    }, 500);
  };

  const handleImpact = (asteroidId: number) => {
    sound.playError();
    setAsteroids(prev => prev.filter(a => a.id !== asteroidId));

    setShield(prev => {
      const next = Math.max(0, prev - 20);
      shieldRef.current = next;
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
    const val = e.target.value.trim().toLowerCase();
    setInputVal(e.target.value);

    const matchedIdx = asteroidsRef.current.findIndex(
      a => !a.destroyed && a.word.toLowerCase() === val
    );

    if (matchedIdx !== -1) {
      const target = asteroidsRef.current[matchedIdx];
      fireTurretAt(target.x + 35, target.y + 25);

      setScore(prev => prev + 150 * waveRef.current);
      setDestroyedCount(prev => {
        const next = prev + 1;
        if (next % 8 === 0) {
          setWave(w => {
            const nextWave = w + 1;
            waveRef.current = nextWave;
            sound.playLevelUp();
            return nextWave;
          });
        }
        return next;
      });

      // Mark asteroid destroyed
      setAsteroids(prev =>
        prev.map(a => (a.id === target.id ? { ...a, destroyed: true } : a))
      );
      setTimeout(() => {
        setAsteroids(prev => prev.filter(a => a.id !== target.id));
      }, 200);

      setInputVal("");
    }
  };

  // Asteroid movement loop
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      if (!containerRef.current || !isPlayingRef.current) return;
      const height = containerRef.current.clientHeight;

      setAsteroids(prev => {
        const updated: Asteroid[] = [];
        for (const a of prev) {
          if (a.destroyed) {
            updated.push(a);
            continue;
          }
          const nextY = a.y + a.speed * 1.8;
          if (nextY >= height - 80) {
            handleImpact(a.id);
          } else {
            updated.push({ ...a, y: nextY });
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
    const interval = Math.max(1100, 3000 - wave * 250);
    const timer = setInterval(() => {
      spawnAsteroid();
    }, interval);

    return () => clearInterval(timer);
  }, [isPlaying, wave, spawnAsteroid]);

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
      title="Asteroid Defense"
      category="Action"
      icon={<Rocket className="w-4 h-4" />}
      soundEnabled={soundEnabled}
      onToggleSound={toggleSound}
      onRestart={startGame}
      restartLabel="Start Mission (Shift+Enter)"
      hudItems={[
        { label: "Defense Score", value: score.toLocaleString(), tone: "cobalt" },
        { label: "Invasion Wave", value: `WAVE ${wave}` },
        { label: "Meteors Shot", value: destroyedCount },
        {
          label: "Shield Integrity",
          value: (
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2.5 rounded-full bg-[#0B0E14] border border-white/10 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    shield > 50 ? "bg-[#60A5FA]" : shield > 20 ? "bg-[#F4D35E]" : "bg-red-500 animate-pulse"
                  }`}
                  style={{ width: `${shield}%` }}
                />
              </div>
              <span className={`text-xs ${shield < 40 ? "text-red-400" : "text-[#60A5FA]"}`}>{shield}%</span>
            </div>
          ),
        },
      ]}
      bottomDock={
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Crosshair className="w-5 h-5 text-[#60A5FA] shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={inputVal}
              onChange={handleInputChange}
              disabled={!isPlaying}
              placeholder={isPlaying ? "Lock in letters to fire cannons..." : "Press Enter or click Initialize Defense..."}
              className="w-full sm:w-96 px-4 py-2.5 rounded-xl bg-[#0B0E14] border border-white/15 text-[#F6EDD6] placeholder:text-[#EAE0C4]/45 font-mono text-sm tracking-wider focus:outline-none focus:border-[#60A5FA] transition-colors disabled:opacity-50"
              autoFocus
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
            <span className="font-mono text-[11px] text-[#EAE0C4]/60 tracking-wider hidden md:block">
              Words closer to orbit inflict imminent shield damage
            </span>
            {!isPlaying && !isGameOver && (
              <button
                type="button"
                onClick={startGame}
                className="px-5 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFDF7] font-mono text-xs uppercase tracking-wider font-bold transition-colors cursor-pointer"
              >
                Initialize Defense
              </button>
            )}
          </div>
        </div>
      }
    >
      {/* Space Battlefield Canvas */}
      <div
        ref={containerRef}
        onClick={() => inputRef.current?.focus()}
        className="relative flex-1 min-h-0 w-full rounded-2xl border border-white/10 bg-[#07080E] overflow-hidden select-none cursor-crosshair shadow-2xl"
        style={{
          backgroundImage: `
            radial-gradient(1px 1px at 20px 30px, #ffffff, rgba(0,0,0,0)),
            radial-gradient(1px 1px at 70px 90px, #60A5FA, rgba(0,0,0,0)),
            radial-gradient(2px 2px at 150px 140px, #ffffff, rgba(0,0,0,0)),
            radial-gradient(1.5px 1.5px at 250px 220px, #888, rgba(0,0,0,0)),
            radial-gradient(1px 1px at 350px 80px, #F4D35E, rgba(0,0,0,0)),
            radial-gradient(2px 2px at 450px 190px, #ffffff, rgba(0,0,0,0))
          `,
          backgroundSize: "550px 550px",
        }}
      >
        {/* Laser Beams */}
        {lasers.map((l) => (
          <svg key={l.id} className="absolute inset-0 w-full h-full pointer-events-none z-20">
            <line
              x1={l.startX}
              y1={l.startY}
              x2={l.targetX}
              y2={l.targetY}
              stroke="#60A5FA"
              strokeWidth="4"
              strokeLinecap="round"
              className="filter drop-shadow-[0_0_12px_#60A5FA]"
            />
          </svg>
        ))}

        {/* Debris Explosions */}
        {debris.map((d) => (
          <div
            key={d.id}
            className="absolute rounded-sm pointer-events-none z-20 transition-all duration-500 ease-out bg-[#F4D35E]"
            style={{
              left: `${d.x}px`,
              top: `${d.y}px`,
              width: `${d.size}px`,
              height: `${d.size}px`,
              boxShadow: "0 0 10px #FF6B2B",
              transform: `translate(${d.tx}px, ${d.ty}px) scale(0)`,
            }}
          />
        ))}

        {/* Incoming Asteroids */}
        {asteroids.map((a) => {
          const isTargeted = inputVal.length > 0 && a.word.toLowerCase().startsWith(inputVal.toLowerCase());
          return (
            <div
              key={a.id}
              className={`absolute transition-all ${a.destroyed ? "scale-150 opacity-0 duration-200" : ""}`}
              style={{ left: `${a.x}px`, top: `${a.y}px` }}
            >
              <div
                className={`relative px-4 py-1.5 rounded-full border font-mono text-sm tracking-widest flex items-center gap-2 shadow-lg backdrop-blur-sm ${
                  isTargeted
                    ? "border-[#60A5FA] bg-black/90 text-[#60A5FA] shadow-[0_0_20px_rgba(96,165,250,0.6)]"
                    : "border-white/20 bg-[#141824]/90 text-[#F6EDD6]"
                }`}
              >
                <Flame className={`w-3.5 h-3.5 ${isTargeted ? "text-[#60A5FA] animate-bounce" : "text-[#F4D35E]"}`} />
                {isTargeted ? (
                  <span>
                    <span className="text-[#60A5FA] font-bold underline">
                      {a.word.substring(0, inputVal.length)}
                    </span>
                    <span className="text-[#F6EDD6]">{a.word.substring(inputVal.length)}</span>
                  </span>
                ) : (
                  <span>{a.word}</span>
                )}
              </div>
            </div>
          );
        })}

        {/* Defense Cannon Turret at bottom center */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none z-10">
          <div
            className="w-4 h-11 bg-gradient-to-t from-white/20 to-[#60A5FA] rounded-t shadow-[0_0_15px_rgba(96,165,250,0.5)] origin-bottom transition-transform duration-75"
            style={{ transform: `rotate(${turretAngle}deg)` }}
          />
          <div className="w-16 h-8 bg-[#121620] border border-[#60A5FA]/50 rounded-t-full flex items-center justify-center">
            <Crosshair className="w-4 h-4 text-[#60A5FA]" />
          </div>
        </div>

        <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#60A5FA]/60 to-transparent" />

        {/* Start Overlay */}
        {!isPlaying && !isGameOver && (
          <div className="absolute inset-0 bg-[#0B0E14]/90 backdrop-blur-sm flex flex-col items-center justify-center p-5 text-center z-40 overflow-y-auto">
            <div className="w-14 h-14 rounded-2xl border border-[#60A5FA]/40 bg-[#2563EB]/20 flex items-center justify-center mb-4">
              <Rocket className="w-7 h-7 text-[#60A5FA]" />
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight uppercase mb-2">Asteroid Defense</h2>
            <p className="text-[#EAE0C4]/75 text-sm max-w-md mb-6 leading-relaxed">
              Type the words locked onto each asteroid to swivel your turret and disintegrate the threat before shield collapse.
            </p>
            <button
              type="button"
              onClick={startGame}
              className="px-8 py-3.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFDF7] font-mono text-xs uppercase tracking-widest font-bold transition-transform active:scale-95 shadow-xl cursor-pointer"
            >
              Initialize Defense (Press Enter)
            </button>
          </div>
        )}

        {/* Game Over Overlay */}
        {isGameOver && (
          <div className="absolute inset-0 bg-[#0B0E14]/95 backdrop-blur-md flex flex-col items-center justify-center p-5 text-center z-40 overflow-y-auto">
            <div className="w-14 h-14 rounded-2xl border border-red-500/40 bg-red-500/15 flex items-center justify-center mb-3 text-red-400">
              <Shield className="w-7 h-7" />
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight uppercase mb-1 text-red-400">
              Shield Destroyed
            </h2>
            <p className="text-[#EAE0C4]/70 text-xs uppercase tracking-widest font-mono mb-5">
              Perimeter breach detected. Re-engage defense system.
            </p>

            <div className="grid grid-cols-3 gap-3 max-w-md w-full mb-6">
              <div className="p-3 rounded-xl border border-white/10 bg-white/[0.04]">
                <span className="block font-mono text-[10px] uppercase text-[#EAE0C4]/60">Final Score</span>
                <span className="font-mono text-lg font-bold text-[#60A5FA]">{score.toLocaleString()}</span>
              </div>
              <div className="p-3 rounded-xl border border-white/10 bg-white/[0.04]">
                <span className="block font-mono text-[10px] uppercase text-[#EAE0C4]/60">Waves</span>
                <span className="font-mono text-lg font-bold text-[#F6EDD6]">WAVE {wave}</span>
              </div>
              <div className="p-3 rounded-xl border border-white/10 bg-white/[0.04]">
                <span className="block font-mono text-[10px] uppercase text-[#EAE0C4]/60">Meteors</span>
                <span className="font-mono text-lg font-bold text-[#F6EDD6]">{destroyedCount}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={startGame}
                className="px-7 py-3 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFDF7] font-mono text-xs uppercase tracking-widest font-bold transition-transform active:scale-95 cursor-pointer"
              >
                Re-engage (Shift+Enter)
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
