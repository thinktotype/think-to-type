import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Trophy, Gauge } from "lucide-react";
import { sound } from "@/lib/sound";
import { ArcadeStageFrame } from "@/modules/arcade/ArcadeStageFrame";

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
  const [playerWpm, setPlayerWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [errors, setErrors] = useState(0);

  const [racers, setRacers] = useState<Racer[]>([
    { id: "player", name: "You", color: "#F26430", progress: 0, wpm: 0, isPlayer: true, avatar: "🏎️" },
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
      { id: "player", name: "You", color: "#F26430", progress: 0, wpm: 0, isPlayer: true, avatar: "🏎️" },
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

    let computedWpm = playerWpm;
    if (startTime) {
      const elapsedMins = (Date.now() - startTime) / 60000;
      if (elapsedMins > 0.01) {
        const words = value.length / 5;
        computedWpm = Math.round(words / elapsedMins);
        setPlayerWpm(computedWpm);
      }
    }

    setRacers((prev) =>
      prev.map((r) => (r.isPlayer ? { ...r, progress: playerProgress, wpm: computedWpm } : r))
    );

    if (value === targetText) {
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
    <ArcadeStageFrame
      title="Word Race"
      category="Speed"
      icon={<Gauge className="w-4 h-4" />}
      soundEnabled={soundEnabled}
      onToggleSound={toggleSound}
      onRestart={initRace}
      restartLabel={raceState === "IDLE" ? "Start Race (Enter)" : "Restart (Shift+Enter)"}
      topControls={
        <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#0B0E14] p-1 font-mono text-[10px] uppercase tracking-wider">
          {(["ROOKIE", "VETERAN", "ELITE"] as const).map((d) => (
            <button
              key={d}
              type="button"
              disabled={raceState === "RACING" || raceState === "COUNTDOWN"}
              onClick={() => setDifficulty(d)}
              className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                difficulty === d
                  ? "bg-[#2563EB] text-[#FFFDF7] font-bold"
                  : "text-[#EAE0C4]/65 hover:text-white"
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      }
      hudItems={[
        { label: "Current Speed", value: `${playerWpm} WPM`, tone: "cobalt" },
        { label: "Accuracy", value: `${accuracy}%` },
        {
          label: "Track Position",
          value: playerRank === 1 ? "1st 🏆" : playerRank === 2 ? "2nd 🥈" : playerRank === 3 ? "3rd 🥉" : "4th",
          tone: "amber",
        },
        { label: "Progress", value: `${racers.find((r) => r.isPlayer)?.progress || 0}%` },
      ]}
      bottomDock={
        <div className="flex items-center gap-3">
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
                : "Click Start Race (or press Enter) to begin!"
            }
            className="w-full px-4 py-2.5 rounded-xl bg-[#0B0E14] border border-white/15 text-[#F6EDD6] placeholder:text-[#EAE0C4]/45 font-mono text-sm tracking-wider focus:outline-none focus:border-[#60A5FA] transition-colors disabled:opacity-50"
            autoFocus
          />
          {raceState === "IDLE" && (
            <button
              type="button"
              onClick={initRace}
              className="px-5 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFDF7] font-mono text-xs font-bold uppercase tracking-widest whitespace-nowrap transition-transform active:scale-95 cursor-pointer"
            >
              Start Race
            </button>
          )}
        </div>
      }
    >
      <div className="flex-1 min-h-0 flex flex-col gap-2.5 sm:gap-3">
        {/* Race Track Container */}
        <div className="rounded-2xl border border-white/10 bg-[#121620] p-3.5 sm:p-5 relative overflow-hidden shrink-0 shadow-xl">
          <div className="flex justify-between items-center pb-2.5 mb-2.5 border-b border-white/10 font-mono text-[10px] tracking-widest uppercase text-[#EAE0C4]/60">
            <span>START LINE // 0m</span>
            <span className="text-[#60A5FA] font-bold">CIRCUIT DE SPEED // 500m</span>
            <span>FINISH</span>
          </div>

          <div className="space-y-2 sm:space-y-2.5">
            {racers.map((racer) => (
              <div key={racer.id} className="relative">
                <div className="flex justify-between items-center text-[11px] font-mono mb-0.5">
                  <span className={`flex items-center gap-1.5 font-bold ${racer.isPlayer ? "text-[#60A5FA]" : "text-[#EAE0C4]/65"}`}>
                    {racer.avatar} {racer.name}
                  </span>
                  <span className="text-[#EAE0C4]/60 text-[10px]">{racer.progress}%</span>
                </div>

                <div className="relative h-7 sm:h-8 bg-[#0B0E14] border border-white/10 rounded-lg overflow-hidden flex items-center">
                  <div
                    className="absolute inset-0 opacity-10 pointer-events-none"
                    style={{
                      backgroundImage: "repeating-linear-gradient(90deg, #fff 0, #fff 2px, transparent 2px, transparent 40px)",
                    }}
                  />
                  <div
                    className="h-full transition-all duration-150 ease-out opacity-25"
                    style={{ width: `${racer.progress}%`, backgroundColor: racer.color }}
                  />
                  <div
                    className="absolute top-1/2 -translate-y-1/2 transition-all duration-150 ease-out text-lg flex items-center"
                    style={{ left: `calc(${Math.min(95, racer.progress)}% - 8px)` }}
                  >
                    <span>{racer.avatar}</span>
                  </div>
                  <div
                    className="absolute right-0 top-0 bottom-0 w-3 border-l border-white/15 opacity-60"
                    style={{
                      backgroundImage: "repeating-conic-gradient(#000 0% 25%, #fff 0% 50%) 50% / 6px 6px",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Centered Idle Launch Overlay inside Track so user sees it immediately */}
          {raceState === "IDLE" && (
            <div className="absolute inset-0 bg-[#0B0E14]/78 backdrop-blur-[2px] flex flex-col items-center justify-center p-4 text-center z-20">
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#F4D35E] font-bold mb-1">
                {difficulty} Grid Ready
              </span>
              <h2 className="text-xl sm:text-2xl font-bold uppercase tracking-tight mb-3">
                4-Lane Speed Circuit
              </h2>
              <button
                type="button"
                onClick={initRace}
                className="px-7 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFDF7] font-mono text-xs font-bold uppercase tracking-widest shadow-xl transition-transform active:scale-95 cursor-pointer"
              >
                Start Race (Press Enter)
              </button>
            </div>
          )}

          {raceState === "COUNTDOWN" && (
            <div className="absolute inset-0 bg-[#0B0E14]/90 backdrop-blur-sm flex flex-col items-center justify-center z-30">
              <span className="font-mono text-5xl sm:text-6xl font-extrabold text-[#60A5FA] animate-ping">
                {countdown > 0 ? countdown : "GO!"}
              </span>
              <span className="font-mono text-xs uppercase tracking-widest text-[#EAE0C4]/70 mt-3">
                Get ready to type!
              </span>
            </div>
          )}

          {raceState === "FINISHED" && (
            <div className="absolute inset-0 bg-[#0B0E14]/95 backdrop-blur-md flex flex-col items-center justify-center z-30 p-4 text-center overflow-y-auto">
              <div className="w-12 h-12 rounded-2xl border border-[#60A5FA]/40 bg-[#2563EB]/20 flex items-center justify-center mb-2 text-[#60A5FA]">
                <Trophy className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold uppercase tracking-tight mb-1">
                {playerRank === 1 ? "1st Place Victory!" : `Race Finished - ${playerRank}th Place`}
              </h2>
              <div className="grid grid-cols-3 gap-3 max-w-md w-full my-3">
                <div className="p-2.5 rounded-xl border border-white/10 bg-white/[0.04]">
                  <span className="block font-mono text-[10px] text-[#EAE0C4]/60 uppercase">Speed</span>
                  <span className="font-mono text-base font-bold text-[#60A5FA]">{playerWpm} WPM</span>
                </div>
                <div className="p-2.5 rounded-xl border border-white/10 bg-white/[0.04]">
                  <span className="block font-mono text-[10px] text-[#EAE0C4]/60 uppercase">Accuracy</span>
                  <span className="font-mono text-base font-bold text-[#F6EDD6]">{accuracy}%</span>
                </div>
                <div className="p-2.5 rounded-xl border border-white/10 bg-white/[0.04]">
                  <span className="block font-mono text-[10px] text-[#EAE0C4]/60 uppercase">Errors</span>
                  <span className="font-mono text-base font-bold text-red-400">{errors}</span>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={initRace}
                  className="px-6 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFDF7] font-mono text-xs font-bold uppercase tracking-widest cursor-pointer"
                >
                  Race Again (Shift+Enter)
                </button>
                <Link
                  to="/games"
                  className="px-5 py-2.5 rounded-full border border-white/15 bg-white/5 font-mono text-xs uppercase tracking-widest text-[#F6EDD6] hover:bg-white/10"
                >
                  Exit to Arcade
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Target Word Stream fills remaining frame cleanly */}
        <div
          onClick={() => inputRef.current?.focus()}
          className="flex-1 min-h-0 rounded-2xl border border-white/10 bg-[#121620] p-4 sm:p-6 overflow-y-auto flex items-center justify-center"
        >
          <div className="font-mono text-base sm:text-xl leading-relaxed select-none tracking-wide max-w-4xl">
            {targetText.split("").map((char, index) => {
              let color = "text-[#EAE0C4]/50";
              let bg = "";
              if (index < userInput.length) {
                if (userInput[index] === char) {
                  color = "text-[#60A5FA] font-bold";
                } else {
                  color = "text-red-400 font-bold underline";
                  bg = "bg-red-500/20";
                }
              } else if (index === userInput.length) {
                color = "text-[#F6EDD6] bg-[#2563EB]/30 border-b-2 border-[#60A5FA] animate-pulse";
              }
              return (
                <span key={index} className={`${color} ${bg}`}>
                  {char}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </ArcadeStageFrame>
  );
}
