"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Volume2, VolumeX, RotateCcw, Trophy, Gauge, Flag, Activity } from "lucide-react";
import { sound } from "@/lib/sound";

interface Racer {
  id: string;
  name: string;
  color: string;
  progress: number; // 0 to 100
  wpm: number;
  isPlayer: boolean;
  avatar: string;
}

const RACE_TEXTS = [
  "The engine roared to life as the signal turned green. Speed is not merely about quick reflexes but finding a consistent rhythm on the keyboard that propels you past every competitor.",
  "Neon lights flickered across the asphalt grid. Precision and endurance dictate who claims the podium in high stakes racing tournaments across the digital frontier.",
  "Aerodynamics and lightning fast gear shifts determine the victor. Keep your eyes forward, trust your muscle memory, and maintain high velocity until you cross the finish line."
];

export default function WordRaceGame() {
  const [raceState, setRaceState] = useState<"IDLE" | "COUNTDOWN" | "RACING" | "FINISHED">("IDLE");
  const [countdown, setCountdown] = useState(3);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [difficulty, setDifficulty] = useState<"ROOKIE" | "VETERAN" | "ELITE">("VETERAN");

  const [targetText, setTargetText] = useState(RACE_TEXTS[0]);
  const [userInput, setUserInput] = useState("");
  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [playerWpm, setPlayerWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [errors, setErrors] = useState(0);

  const [racers, setRacers] = useState<Racer[]>([
    { id: "player", name: "You (Operative)", color: "#D8FF3E", progress: 0, wpm: 0, isPlayer: true, avatar: "🏎️" },
    { id: "bot1", name: "Nova-01", color: "#60A5FA", progress: 0, wpm: 45, isPlayer: false, avatar: "🚙" },
    { id: "bot2", name: "Cipher-X", color: "#C084FC", progress: 0, wpm: 65, isPlayer: false, avatar: "🚀" },
    { id: "bot3", name: "Apex-9", color: "#F87171", progress: 0, wpm: 85, isPlayer: false, avatar: "⚡" },
  ]);

  const inputRef = useRef<HTMLInputElement>(null);
  const raceStateRef = useRef(raceState);
  raceStateRef.current = raceState;

  const toggleSound = () => {
    sound.enabled = !soundEnabled;
    setSoundEnabled(!soundEnabled);
  };

  const initRace = () => {
    const text = RACE_TEXTS[Math.floor(Math.random() * RACE_TEXTS.length)];
    setTargetText(text);
    setUserInput("");
    setStartTime(null);
    setEndTime(null);
    setPlayerWpm(0);
    setAccuracy(100);
    setErrors(0);
    setCountdown(3);

    // Bot speed presets
    let bot1Speed = 42;
    let bot2Speed = 60;
    let bot3Speed = 78;
    if (difficulty === "ROOKIE") {
      bot1Speed = 32;
      bot2Speed = 45;
      bot3Speed = 58;
    } else if (difficulty === "ELITE") {
      bot1Speed = 55;
      bot2Speed = 75;
      bot3Speed = 95;
    }

    setRacers([
      { id: "player", name: "You (Operative)", color: "#D8FF3E", progress: 0, wpm: 0, isPlayer: true, avatar: "🏎️" },
      { id: "bot1", name: "Nova-01", color: "#60A5FA", progress: 0, wpm: bot1Speed, isPlayer: false, avatar: "🚙" },
      { id: "bot2", name: "Cipher-X", color: "#C084FC", progress: 0, wpm: bot2Speed, isPlayer: false, avatar: "🚀" },
      { id: "bot3", name: "Apex-9", color: "#F87171", progress: 0, wpm: bot3Speed, isPlayer: false, avatar: "⚡" },
    ]);

    setRaceState("COUNTDOWN");
  };

  // Countdown runner
  useEffect(() => {
    if (raceState !== "COUNTDOWN") return;
    if (countdown > 0) {
      sound.playSuccess(400 + (3 - countdown) * 100);
      const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      sound.playLevelUp();
      setRaceState("RACING");
      setStartTime(Date.now());
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [raceState, countdown]);

  // Handle player typing
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (raceState !== "RACING") return;
    const value = e.target.value;
    setUserInput(value);
    sound.playKeypress();

    // Accuracy check
    let err = 0;
    for (let i = 0; i < value.length; i++) {
      if (value[i] !== targetText[i]) err++;
    }
    setErrors(err);
    const acc = value.length > 0 ? Math.max(0, Math.round(((value.length - err) / value.length) * 100)) : 100;
    setAccuracy(acc);

    // Calculate progress
    const playerProgress = Math.min(100, Math.round((value.length / targetText.length) * 100));

    // Live WPM
    if (startTime) {
      const elapsedMins = (Date.now() - startTime) / 60000;
      if (elapsedMins > 0.01) {
        const words = value.length / 5;
        const currentWpm = Math.round(words / elapsedMins);
        setPlayerWpm(currentWpm);
      }
    }

    setRacers(prev =>
      prev.map(r => (r.isPlayer ? { ...r, progress: playerProgress, wpm: playerWpm } : r))
    );

    // Check completion
    if (value === targetText) {
      setEndTime(Date.now());
      setRaceState("FINISHED");
      sound.playLevelUp();
    }
  };

  // Bot simulation loop during RACING
  useEffect(() => {
    if (raceState !== "RACING" || !startTime) return;

    const interval = setInterval(() => {
      const elapsedSec = (Date.now() - startTime) / 1000;

      setRacers(prev =>
        prev.map(r => {
          if (r.isPlayer) return r;
          // Calculate bot progress based on their target WPM
          // Target text has N characters ~ (N / 5) words
          const totalWords = targetText.length / 5;
          const wordsTyped = (r.wpm / 60) * elapsedSec;
          // Add small random fluctuation
          const jitter = (Math.random() - 0.5) * 1.5;
          const progress = Math.min(100, Math.max(0, ((wordsTyped + jitter) / totalWords) * 100));
          return { ...r, progress: Math.round(progress) };
        })
      );
    }, 150);

    return () => clearInterval(interval);
  }, [raceState, startTime, targetText]);

  // Compute standings
  const sortedStandings = [...racers].sort((a, b) => b.progress - a.progress);
  const playerRank = sortedStandings.findIndex(r => r.isPlayer) + 1;

  // Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && e.key === "Enter") {
        e.preventDefault();
        initRace();
      }
      if (raceState === "IDLE" && e.key === "Enter") {
        initRace();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [raceState]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      {/* Top Bar Navigation */}
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/games"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Exit to Arcade
        </Link>
        <div className="flex items-center gap-4">
          {/* Bot Difficulty Selector */}
          <div className="flex items-center gap-1 border border-border bg-background-2 p-1 font-mono text-[10px] uppercase tracking-wider">
            {(["ROOKIE", "VETERAN", "ELITE"] as const).map(d => (
              <button
                key={d}
                disabled={raceState === "RACING" || raceState === "COUNTDOWN"}
                onClick={() => setDifficulty(d)}
                className={`px-2 py-1 transition-colors ${
                  difficulty === d
                    ? "bg-primary text-background font-bold"
                    : "text-muted hover:text-foreground"
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <button
            onClick={toggleSound}
            className="p-2 border border-border bg-background-2 hover:border-primary text-muted hover:text-foreground transition-colors"
            title={soundEnabled ? "Mute" : "Unmute"}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-primary" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            onClick={initRace}
            className="inline-flex items-center gap-2 px-4 py-2 border border-border bg-background-2 hover:border-primary font-mono text-xs uppercase tracking-widest text-foreground transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Start Race (Shift+Enter)
          </button>
        </div>
      </div>

      {/* Telemetry Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="p-3 border border-border bg-background-2 flex flex-col">
          <span className="font-mono text-[10px] uppercase text-muted tracking-widest flex items-center gap-1.5">
            <Gauge className="w-3.5 h-3.5 text-primary" /> Current Speed
          </span>
          <span className="font-mono text-2xl font-bold text-primary">{playerWpm} WPM</span>
        </div>
        <div className="p-3 border border-border bg-background-2 flex flex-col">
          <span className="font-mono text-[10px] uppercase text-muted tracking-widest flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-foreground" /> Accuracy
          </span>
          <span className="font-mono text-2xl font-bold text-foreground">{accuracy}%</span>
        </div>
        <div className="p-3 border border-border bg-background-2 flex flex-col">
          <span className="font-mono text-[10px] uppercase text-muted tracking-widest flex items-center gap-1.5">
            <Flag className="w-3.5 h-3.5 text-amber-400" /> Track Position
          </span>
          <span className="font-mono text-2xl font-bold text-amber-400">
            {playerRank === 1 ? "1st 🏆" : playerRank === 2 ? "2nd 🥈" : playerRank === 3 ? "3rd 🥉" : "4th"}
          </span>
        </div>
        <div className="p-3 border border-border bg-background-2 flex flex-col">
          <span className="font-mono text-[10px] uppercase text-muted tracking-widest">Progress</span>
          <span className="font-mono text-2xl font-bold text-foreground">
            {racers.find(r => r.isPlayer)?.progress || 0}%
          </span>
        </div>
      </div>

      {/* Race Track Canvas Container */}
      <div className="border border-border bg-[#0D0D0B] p-6 mb-6 relative overflow-hidden">
        {/* Track header lines */}
        <div className="flex justify-between items-center pb-4 mb-4 border-b border-border/40 font-mono text-[10px] tracking-widest uppercase text-muted">
          <span>START LINE // 0m</span>
          <span className="text-primary font-bold">CIRCUIT DE SPEED // 500m</span>
          <span>CHECKERED FLAG // FINISH</span>
        </div>

        {/* 4 Lanes */}
        <div className="space-y-4">
          {racers.map(racer => (
            <div key={racer.id} className="relative">
              {/* Lane Info */}
              <div className="flex justify-between items-center text-xs font-mono mb-1">
                <span className={`flex items-center gap-1.5 font-bold ${racer.isPlayer ? "text-primary" : "text-muted"}`}>
                  {racer.avatar} {racer.name}
                </span>
                <span className="text-muted text-[10px]">{racer.progress}%</span>
              </div>

              {/* Lane Track */}
              <div className="relative h-9 bg-background-2 border border-border/80 rounded-none overflow-hidden flex items-center">
                {/* Track hash marks */}
                <div
                  className="absolute inset-0 opacity-10 pointer-events-none"
                  style={{
                    backgroundImage: "repeating-linear-gradient(90deg, #fff 0, #fff 2px, transparent 2px, transparent 40px)"
                  }}
                />

                {/* Progress fill */}
                <div
                  className="h-full transition-all duration-150 ease-out opacity-20"
                  style={{
                    width: `${racer.progress}%`,
                    backgroundColor: racer.color,
                  }}
                />

                {/* Racer Vehicle Marker */}
                <div
                  className="absolute top-1/2 -translate-y-1/2 transition-all duration-150 ease-out text-xl flex items-center"
                  style={{
                    left: `calc(${Math.min(96, racer.progress)}% - 10px)`,
                  }}
                >
                  <span className="filter drop-shadow-[0_0_8px_rgba(216,255,62,0.6)]">
                    {racer.avatar}
                  </span>
                </div>

                {/* Finish Line Checkered pattern */}
                <div
                  className="absolute right-0 top-0 bottom-0 w-3 border-l border-border opacity-60"
                  style={{
                    backgroundImage: "repeating-conic-gradient(#000 0% 25%, #fff 0% 50%) 50% / 6px 6px"
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Countdown Overlay */}
        {raceState === "COUNTDOWN" && (
          <div className="absolute inset-0 bg-background/90 backdrop-blur-sm flex flex-col items-center justify-center z-30">
            <span className="font-mono text-6xl font-extrabold text-primary animate-ping">
              {countdown > 0 ? countdown : "GO!"}
            </span>
            <span className="font-mono text-xs uppercase tracking-widest text-muted mt-4">
              Get ready to type!
            </span>
          </div>
        )}

        {/* Finished Overlay */}
        {raceState === "FINISHED" && (
          <div className="absolute inset-0 bg-background/95 backdrop-blur-md flex flex-col items-center justify-center z-30 p-6">
            <div className="w-16 h-16 rounded-full border border-primary/40 bg-primary/10 flex items-center justify-center mb-4 text-primary">
              <Trophy className="w-8 h-8" />
            </div>
            <h2 className="text-3xl font-bold uppercase tracking-tight mb-2">
              {playerRank === 1 ? "1st Place Victory!" : `Race Finished - ${playerRank}th Place`}
            </h2>
            <p className="font-mono text-xs text-muted uppercase tracking-widest mb-6">
              Circuit telemetry logged successfully.
            </p>

            <div className="grid grid-cols-3 gap-4 max-w-md w-full mb-8">
              <div className="p-3 border border-border bg-background-2 text-center">
                <span className="block font-mono text-[10px] text-muted uppercase">Final Speed</span>
                <span className="font-mono text-xl font-bold text-primary">{playerWpm} WPM</span>
              </div>
              <div className="p-3 border border-border bg-background-2 text-center">
                <span className="block font-mono text-[10px] text-muted uppercase">Accuracy</span>
                <span className="font-mono text-xl font-bold text-foreground">{accuracy}%</span>
              </div>
              <div className="p-3 border border-border bg-background-2 text-center">
                <span className="block font-mono text-[10px] text-muted uppercase">Errors</span>
                <span className="font-mono text-xl font-bold text-red-400">{errors}</span>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={initRace}
                className="px-8 py-3 bg-primary text-background font-mono text-xs font-bold uppercase tracking-widest hover:bg-primary/90 transition-transform active:scale-95"
              >
                Race Again (Shift+Enter)
              </button>
              <Link
                href="/games"
                className="px-6 py-3 border border-border bg-background-2 font-mono text-xs uppercase tracking-widest text-foreground hover:border-primary transition-colors"
              >
                Arcade Menu
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Target Word Stream to Type */}
      <div className="p-6 border border-border bg-background-2 mb-4">
        <div className="font-mono text-lg leading-relaxed select-none tracking-wide">
          {targetText.split("").map((char, index) => {
            let color = "text-muted/60";
            let bg = "";
            if (index < userInput.length) {
              if (userInput[index] === char) {
                color = "text-primary font-bold";
              } else {
                color = "text-red-500 font-bold underline";
                bg = "bg-red-500/20";
              }
            } else if (index === userInput.length) {
              color = "text-foreground bg-primary/20 border-b-2 border-primary animate-pulse";
            }
            return (
              <span key={index} className={`${color} ${bg}`}>
                {char}
              </span>
            );
          })}
        </div>
      </div>

      {/* Hidden/Active Input Box */}
      <div className="p-4 border border-border bg-background-2 flex items-center gap-4">
        <input
          ref={inputRef}
          type="text"
          value={userInput}
          onChange={handleInputChange}
          disabled={raceState !== "RACING"}
          placeholder={
            raceState === "RACING"
              ? "Type the text above to accelerate..."
              : raceState === "COUNTDOWN"
              ? "Prepare for launch..."
              : "Click Start Race (or Shift+Enter) to begin!"
          }
          className="w-full px-4 py-3 bg-background border border-border text-foreground font-mono text-sm tracking-wider focus:outline-none focus:border-primary transition-colors disabled:opacity-50"
          autoFocus
        />
        {raceState === "IDLE" && (
          <button
            onClick={initRace}
            className="px-6 py-3 bg-primary text-background font-mono text-xs font-bold uppercase tracking-widest whitespace-nowrap hover:bg-primary/90 transition-transform"
          >
            Start Race
          </button>
        )}
      </div>
    </div>
  );
}
