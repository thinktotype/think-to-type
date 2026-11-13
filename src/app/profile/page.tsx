"use client";

import { User, Activity, Clock, Award, Target, Edit2, Check, X, Trophy, Flame } from "lucide-react";
import { useSession, signIn } from "next-auth/react";
import { useState, useEffect, useMemo } from "react";
import Link from "next/link";

interface ProfileScore {
  wpm: number;
  accuracy: number;
  missedKeys?: string | null;
}

interface ProfileAchievement {
  id: string;
  badgeId: string;
}

interface ProfileResponse {
  scores: ProfileScore[];
  achievements: ProfileAchievement[];
}

export default function ProfilePage() {
  const { data: session, status, update } = useSession();
  const isLoading = status === "loading";
  
  const user = session?.user;

  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [usernameInput, setUsernameInput] = useState("");
  const [usernameError, setUsernameError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [profileData, setProfileData] = useState<ProfileResponse | null>(null);

  useEffect(() => {
    if (user?.username) {
      setUsernameInput(user.username);
    }
  }, [user?.username]);

  useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/user/profile").then(res => res.json()).then((data: ProfileResponse) => {
        if (data.scores) setProfileData(data);
      });
    }
  }, [status]);

  const { stats, heatmap } = useMemo(() => {
    if (!profileData) return { stats: null, heatmap: {} };
    
    let totalWpm = 0;
    let totalAcc = 0;
    const totalTests = profileData.scores.length;
    const heatmapAgg: Record<string, number> = {};

    profileData.scores.forEach(score => {
      totalWpm += score.wpm;
      totalAcc += score.accuracy;
      if (score.missedKeys) {
        try {
          const keys = JSON.parse(score.missedKeys);
          for (const k in keys) {
            heatmapAgg[k] = (heatmapAgg[k] || 0) + keys[k];
          }
        } catch (e) {}
      }
    });

    const maxErrors = Math.max(1, ...Object.values(heatmapAgg));

    return {
      stats: {
        avgWpm: totalTests ? Math.round(totalWpm / totalTests) : 0,
        avgAcc: totalTests ? Math.round(totalAcc / totalTests) : 0,
        tests: totalTests,
      },
      heatmap: heatmapAgg,
      maxErrors
    };
  }, [profileData]);

  const handleSaveUsername = async () => {
    if (!usernameInput || usernameInput.length < 3) {
      setUsernameError("Must be at least 3 characters.");
      return;
    }
    
    setIsSaving(true);
    setUsernameError("");

    try {
      const res = await fetch("/api/user/username", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: usernameInput }),
      });
      
      const data = await res.json();
      if (!res.ok) {
        setUsernameError(data.error || "Failed to update.");
      } else {
        await update(); // Update local next-auth session
        setIsEditingUsername(false);
      }
    } catch (e) {
      setUsernameError("An error occurred.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="container mx-auto px-6 py-12 md:py-24 max-w-5xl">
      <div className="flex items-center gap-3 mb-12">
        <div className="w-8 h-[1px] bg-primary" />
        <span className="font-mono text-[10px] tracking-widest text-muted uppercase">Operative Data // 04</span>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: User Identity */}
        <div className="md:col-span-1 border border-border bg-background-2 p-8 flex flex-col items-center text-center">
          <div className="w-24 h-24 border border-primary rounded-full flex items-center justify-center mb-6 bg-background relative overflow-hidden">
            {user?.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.image} alt={user.name || "Profile"} className="w-full h-full object-cover" />
            ) : (
              <User className="w-10 h-10 text-primary" />
            )}
            <div className="absolute inset-0 rounded-full border border-primary animate-ping opacity-20" />
          </div>
          
          <h2 className="text-2xl font-medium tracking-tight uppercase mb-1">
            {isLoading ? "Loading..." : user?.name || "Guest User"}
          </h2>
          
          {user?.email && (
            <span className="font-mono text-xs text-muted mb-4 block">{user.email}</span>
          )}

          {/* Username Editor */}
          {user && (
            <div className="w-full mb-6 text-left border border-border/50 p-4 bg-background">
              <div className="flex justify-between items-center mb-2">
                <span className="font-mono text-[10px] uppercase text-muted tracking-widest">Public Username</span>
                {!isEditingUsername ? (
                  <button onClick={() => setIsEditingUsername(true)} className="text-primary hover:text-primary/80 transition-colors">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button onClick={() => { setIsEditingUsername(false); setUsernameInput(user.username || ""); setUsernameError(""); }} className="text-muted hover:text-foreground transition-colors">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              
              {!isEditingUsername ? (
                <div className="font-mono text-sm text-primary font-bold">
                  {user.username ? `@${user.username}` : <span className="text-amber-500 font-normal">Not Set (Required for Leaderboard)</span>}
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={usernameInput}
                      onChange={e => setUsernameInput(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
                      placeholder="Enter username..."
                      className="flex-1 bg-background-2 border border-border px-2 py-1.5 font-mono text-xs focus:outline-none focus:border-primary text-foreground"
                      maxLength={20}
                    />
                    <button 
                      onClick={handleSaveUsername}
                      disabled={isSaving}
                      className="bg-primary text-background px-3 flex items-center justify-center hover:bg-primary/90 disabled:opacity-50"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                  {usernameError && <span className="font-mono text-[10px] text-red-500">{usernameError}</span>}
                </div>
              )}
            </div>
          )}

          {/* Age Placeholder as requested */}
          <div className="font-mono text-xs text-muted border border-border/50 px-3 py-1 mb-6 inline-flex gap-2 bg-background">
            <span>Age:</span> 
            <span className="text-foreground">{user ? "Not Set" : "N/A"}</span>
          </div>
          
          <span className={`font-mono text-[10px] tracking-widest uppercase mb-8 ${user ? "text-success" : "text-amber-500"}`}>
            Status: {user ? "Online & Authenticated" : "Offline / Guest"}
          </span>
          
          {!user && !isLoading && (
            <Link href="/login" className="w-full block font-mono text-xs tracking-widest text-center px-6 py-3 border border-border text-foreground hover:bg-primary hover:text-background hover:border-primary transition-colors uppercase">
              Login to Save Data
            </Link>
          )}
        </div>

        {/* Right Column: Telemetry Data */}
        <div className="md:col-span-2 flex flex-col gap-8">
          
          {/* Main Telemetry */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border border-border bg-background-2 p-6 flex flex-col">
              <div className="flex items-center gap-3 mb-4 text-muted">
                <Activity className="w-4 h-4" />
                <span className="font-mono text-[10px] tracking-widest uppercase">Avg Speed</span>
              </div>
              <div className="text-4xl font-mono text-primary">{stats?.avgWpm ?? '--'} <span className="text-sm text-muted">WPM</span></div>
            </div>
            <div className="border border-border bg-background-2 p-6 flex flex-col">
              <div className="flex items-center gap-3 mb-4 text-muted">
                <Target className="w-4 h-4" />
                <span className="font-mono text-[10px] tracking-widest uppercase">Avg Accuracy</span>
              </div>
              <div className="text-4xl font-mono text-primary">{stats?.avgAcc ?? '--'} <span className="text-sm text-muted">%</span></div>
            </div>
            <div className="border border-border bg-background-2 p-6 flex flex-col">
              <div className="flex items-center gap-3 mb-4 text-muted">
                <Award className="w-4 h-4" />
                <span className="font-mono text-[10px] tracking-widest uppercase">Tests Taken</span>
              </div>
              <div className="text-4xl font-mono text-primary">{stats?.tests ?? 0}</div>
            </div>
            <div className="border border-border bg-background-2 p-6 flex flex-col">
              <div className="flex items-center gap-3 mb-4 text-muted">
                <Trophy className="w-4 h-4" />
                <span className="font-mono text-[10px] tracking-widest uppercase">Badges Unlocked</span>
              </div>
              <div className="text-4xl font-mono text-primary">{profileData?.achievements?.length ?? 0}</div>
            </div>
          </div>

          {/* Keyboard Heatmap */}
          <div className="border border-border bg-background-2 p-8">
            <div className="flex items-center gap-3 mb-6">
              <Flame className="w-5 h-5 text-red-500" />
              <h3 className="text-xl font-medium tracking-tight uppercase">Keyboard Heatmap</h3>
            </div>
            <p className="font-mono text-xs text-muted mb-6">Keys highlighted in red are your most frequent errors.</p>
            
            <div className="flex flex-col items-center justify-center py-8 border border-dashed border-border/50 bg-background">
              {!profileData ? (
                <span className="font-mono text-xs tracking-widest uppercase text-muted">Log in to view analytics.</span>
              ) : Object.keys(heatmap).length === 0 ? (
                <span className="font-mono text-xs tracking-widest uppercase text-muted">No errors recorded yet. Play a test!</span>
              ) : (
                <div className="flex flex-wrap max-w-sm justify-center gap-2">
                  {Object.entries(heatmap).sort((a,b) => b[1] - a[1]).slice(0, 12).map(([key, count]) => (
                    <div key={key} className="flex flex-col items-center p-3 border border-red-500/20 bg-red-500/5">
                      <span className="font-mono text-lg font-bold text-foreground mb-1">{key === " " ? "SPACE" : key}</span>
                      <span className="font-mono text-[10px] text-red-400">{count} errors</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Trophy Case */}
          <div className="border border-border bg-background-2 p-8">
            <h3 className="text-xl font-medium tracking-tight uppercase mb-6 flex items-center gap-3">
              <Trophy className="w-5 h-5 text-amber-400" /> Trophy Case
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {!profileData ? (
                <div className="col-span-full py-12 text-center text-muted border border-dashed border-border">
                  <span className="font-mono text-xs tracking-widest uppercase">Log in to track badges.</span>
                </div>
              ) : profileData.achievements.length === 0 ? (
                <div className="col-span-full py-12 text-center text-muted border border-dashed border-border">
                  <span className="font-mono text-xs tracking-widest uppercase">No badges yet. Start practicing!</span>
                </div>
              ) : (
                profileData.achievements.map((ach) => (
                  <div key={ach.id} className="p-4 border border-amber-500/30 bg-amber-500/5 flex flex-col items-center text-center">
                    <Trophy className="w-8 h-8 text-amber-400 mb-3" />
                    <span className="font-mono text-xs uppercase tracking-widest text-foreground font-bold mb-1">
                      {ach.badgeId.replace("_", " ")}
                    </span>
                    <span className="font-mono text-[9px] text-muted tracking-widest uppercase">
                      Unlocked
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
