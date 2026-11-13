"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, Volume2, VolumeX, RotateCcw, Shield, Rocket, Flame, Crosshair } from "lucide-react";
import { sound } from "@/lib/sound";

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
            <RotateCcw className="w-3.5 h-3.5" /> Start Mission (Shift+Enter)
          </button>
        </div>
      </div>

      {/* Defense HUD */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        <div className="p-3 border border-border bg-background-2 flex flex-col">
          <span className="font-mono text-[10px] uppercase text-muted tracking-widest">Defense Score</span>
          <span className="font-mono text-2xl font-bold text-primary">{score.toLocaleString()}</span>
        </div>
        <div className="p-3 border border-border bg-background-2 flex flex-col">
          <span className="font-mono text-[10px] uppercase text-muted tracking-widest">Invasion Wave</span>
          <span className="font-mono text-2xl font-bold text-foreground">WAVE {wave}</span>
        </div>
        <div className="p-3 border border-border bg-background-2 flex flex-col">
          <span className="font-mono text-[10px] uppercase text-muted tracking-widest">Meteors Obliterated</span>
          <span className="font-mono text-2xl font-bold text-foreground">{destroyedCount}</span>
        </div>
        <div className="p-3 border border-border bg-background-2 flex flex-col">
          <span className="font-mono text-[10px] uppercase text-muted tracking-widest flex items-center justify-between">
            <span>Shield Integrity</span>
            <span className={shield < 40 ? "text-red-500 font-bold" : "text-primary"}>{shield}%</span>
          </span>
          <div className="w-full h-3 bg-background border border-border mt-2 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                shield > 50 ? "bg-primary" : shield > 20 ? "bg-amber-400" : "bg-red-500 animate-pulse"
              }`}
              style={{ width: `${shield}%` }}
            />
          </div>
        </div>
      </div>

      {/* Space Battlefield Canvas */}
      <div
        ref={containerRef}
        onClick={() => inputRef.current?.focus()}
        className="relative w-full h-[520px] border border-border bg-[#07070B] overflow-hidden select-none cursor-crosshair shadow-2xl"
        style={{
          backgroundImage: `
            radial-gradient(1px 1px at 20px 30px, #ffffff, rgba(0,0,0,0)),
            radial-gradient(1px 1px at 70px 90px, #D8FF3E, rgba(0,0,0,0)),
            radial-gradient(2px 2px at 150px 140px, #ffffff, rgba(0,0,0,0)),
            radial-gradient(1.5px 1.5px at 250px 220px, #888, rgba(0,0,0,0)),
            radial-gradient(1px 1px at 350px 80px, #D8FF3E, rgba(0,0,0,0)),
            radial-gradient(2px 2px at 450px 190px, #ffffff, rgba(0,0,0,0))
          `,
          backgroundSize: "550px 550px",
        }}
      >
        {/* Laser Beams */}
        {lasers.map(l => (
          <svg key={l.id} className="absolute inset-0 w-full h-full pointer-events-none z-20">
            <line
              x1={l.startX}
              y1={l.startY}
              x2={l.targetX}
              y2={l.targetY}
              stroke="#D8FF3E"
              strokeWidth="4"
              strokeLinecap="round"
              className="filter drop-shadow-[0_0_12px_#D8FF3E]"
            />
          </svg>
        ))}

        {/* Debris Explosions */}
        {debris.map(d => (
          <div
            key={d.id}
            className="absolute rounded-sm pointer-events-none z-20 transition-all duration-500 ease-out bg-[#FF9900]"
            style={{
              left: `${d.x}px`,
              top: `${d.y}px`,
              width: `${d.size}px`,
              height: `${d.size}px`,
              boxShadow: "0 0 10px #FF5500",
              transform: `translate(${d.tx}px, ${d.ty}px) scale(0)`,
            }}
          />
        ))}

        {/* Incoming Asteroids */}
        {asteroids.map(a => {
          const isTargeted = inputVal.length > 0 && a.word.toLowerCase().startsWith(inputVal.toLowerCase());
          return (
            <div
              key={a.id}
              className={`absolute transition-all ${
                a.destroyed ? "scale-150 opacity-0 duration-200" : ""
              }`}
              style={{
                left: `${a.x}px`,
                top: `${a.y}px`,
              }}
            >
              <div
                className={`relative px-4 py-2 rounded-full border font-mono text-sm tracking-widest flex items-center gap-2 shadow-lg backdrop-blur-sm ${
                  isTargeted
                    ? "border-[#D8FF3E] bg-black/90 text-[#D8FF3E] shadow-[0_0_20px_rgba(216,255,62,0.6)]"
                    : "border-border/80 bg-background-2/90 text-foreground"
                }`}
              >
                <Flame className={`w-3.5 h-3.5 ${isTargeted ? "text-[#D8FF3E] animate-bounce" : "text-amber-500"}`} />
                {isTargeted ? (
                  <span>
                    <span className="text-[#D8FF3E] font-bold underline">
                      {a.word.substring(0, inputVal.length)}
                    </span>
                    <span className="text-foreground">{a.word.substring(inputVal.length)}</span>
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
            className="w-4 h-12 bg-gradient-to-t from-border to-primary rounded-t shadow-[0_0_15px_rgba(216,255,62,0.5)] origin-bottom transition-transform duration-75"
            style={{ transform: `rotate(${turretAngle}deg)` }}
          />
          <div className="w-16 h-8 bg-background-2 border border-primary/50 rounded-t-full flex items-center justify-center">
            <Crosshair className="w-4 h-4 text-primary" />
          </div>
        </div>

        {/* Shield Perimeter Graphic */}
        <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

        {/* Start Overlay */}
        {!isPlaying && !isGameOver && (
          <div className="absolute inset-0 bg-background/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-40">
            <div className="w-16 h-16 rounded-full border border-primary/40 bg-primary/10 flex items-center justify-center mb-6">
              <Rocket className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-tight uppercase mb-3">Asteroid Defense</h2>
            <p className="text-muted text-sm max-w-md mb-8 leading-relaxed">
              Meteors are descending on orbital trajectories! Type the words locked onto each asteroid to swivel your turret and disintegrate the threat before shield collapse.
            </p>
            <button
              onClick={startGame}
              className="px-8 py-3.5 bg-primary text-background font-mono text-xs uppercase tracking-widest font-bold hover:bg-primary/90 transition-transform active:scale-95 shadow-[0_0_20px_rgba(216,255,62,0.3)]"
            >
              Initialize Defense (Press Enter)
            </button>
          </div>
        )}

        {/* Game Over Overlay */}
        {isGameOver && (
          <div className="absolute inset-0 bg-background/95 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-40">
            <div className="w-16 h-16 rounded-full border border-destructive/40 bg-destructive/10 flex items-center justify-center mb-4 text-destructive">
              <Shield className="w-8 h-8" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-tight uppercase mb-2 text-destructive">
              Shield Destroyed
            </h2>
            <p className="text-muted text-xs uppercase tracking-widest font-mono mb-8">
              Perimeter breach detected. Re-engage defense system.
            </p>

            <div className="grid grid-cols-3 gap-4 max-w-md w-full mb-8">
              <div className="p-4 border border-border bg-background-2 text-center">
                <span className="block font-mono text-[10px] uppercase text-muted">Final Score</span>
                <span className="font-mono text-xl font-bold text-primary">{score.toLocaleString()}</span>
              </div>
              <div className="p-4 border border-border bg-background-2 text-center">
                <span className="block font-mono text-[10px] uppercase text-muted">Waves Cleared</span>
                <span className="font-mono text-xl font-bold text-foreground">WAVE {wave}</span>
              </div>
              <div className="p-4 border border-border bg-background-2 text-center">
                <span className="block font-mono text-[10px] uppercase text-muted">Meteors Shot</span>
                <span className="font-mono text-xl font-bold text-foreground">{destroyedCount}</span>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={startGame}
                className="px-8 py-3.5 bg-primary text-background font-mono text-xs uppercase tracking-widest font-bold hover:bg-primary/90 transition-transform active:scale-95"
              >
                Re-engage (Shift+Enter)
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

      {/* Target Input Dock */}
      <div className="mt-4 p-4 border border-border bg-background-2 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Crosshair className="w-5 h-5 text-primary shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={inputVal}
            onChange={handleInputChange}
            disabled={!isPlaying}
            placeholder={isPlaying ? "Lock in letters to fire cannons..." : "Start defense to begin typing..."}
            className="w-full sm:w-96 px-4 py-2.5 bg-background border border-border text-foreground placeholder:text-muted/60 font-mono text-sm tracking-wider focus:outline-none focus:border-primary transition-colors disabled:opacity-50"
            autoFocus
          />
        </div>

        <div className="font-mono text-[11px] text-muted tracking-wider hidden sm:block">
          TACTICAL HINT: Words closer to the ground inflict imminent shield damage!
        </div>
      </div>
    </div>
  );
}
