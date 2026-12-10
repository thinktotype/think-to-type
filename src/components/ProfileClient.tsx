import {
  Activity,
  Award,
  Check,
  Clock,
  Edit2,
  Flame,
  Link2,
  LogOut,
  Target,
  Trophy,
  User,
  X,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TurnstileWidget } from "@/components/TurnstileWidget";
import type { AuthUser } from "@/types/auth";
import { useAuth } from "@/context/AuthContext";
import { requestLogout } from "@/lib/auth/logout-client";

interface ProfileScore {
  id: string;
  wpm: number;
  accuracy: number;
  missedKeys?: string | null;
  verified?: boolean;
}

interface ProfileAchievement {
  id: string;
  badgeId: string;
}

interface ProfileResponse {
  scores: ProfileScore[];
  achievements: ProfileAchievement[];
  summary: { totalScores: number; verifiedScores: number; averageWpm: number; averageAccuracy: number };
  page: { limit: number; hasMore: boolean; nextCursor: string | null };
}

const PROVIDERS = [
  { id: "google", label: "Google" },
  { id: "github", label: "GitHub" },
] as const;

export function ProfileClient({
  user,
  linkedProviders,
  siteKey,
  notice,
  linkError,
}: {
  user: AuthUser | null;
  linkedProviders: string[];
  siteKey: string;
  notice: string;
  linkError: string;
}) {
  const navigate = useNavigate();
  const { refreshSession } = useAuth();
  const [isEditingUsername, setIsEditingUsername] = useState(false);
  const [usernameInput, setUsernameInput] = useState(user?.username ?? "");
  const [username, setUsername] = useState(user?.username ?? null);
  const [usernameError, setUsernameError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [usernameToken, setUsernameToken] = useState<string | null>(null);
  const [usernameWidgetKey, setUsernameWidgetKey] = useState(0);

  const [linkingProvider, setLinkingProvider] = useState<string | null>(null);
  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const logoutInFlight = useRef(false);

  const [profileData, setProfileData] = useState<ProfileResponse | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetch("/api/user/profile?limit=20")
      .then((response) => {
        if (!response.ok) throw new Error("Profile history is temporarily unavailable.");
        return response.json() as Promise<ProfileResponse>;
      })
      .then((data: ProfileResponse) => {
        if (!cancelled && Array.isArray(data.scores)) setProfileData(data);
      })
      .catch(() => { if (!cancelled) setProfileError("Profile history is temporarily unavailable."); });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const { stats, heatmap } = useMemo(() => {
    if (!profileData) return { stats: null, heatmap: {} as Record<string, number> };

    const heatmapAgg: Record<string, number> = {};

    profileData.scores.forEach((score) => {
      if (score.missedKeys) {
        try {
          const keys = JSON.parse(score.missedKeys) as Record<string, number>;
          for (const key in keys) {
            heatmapAgg[key] = (heatmapAgg[key] || 0) + keys[key];
          }
        } catch {
          // Ignore malformed telemetry from older rows.
        }
      }
    });

    return {
      stats: {
        avgWpm: profileData.summary.averageWpm,
        avgAcc: profileData.summary.averageAccuracy,
        tests: profileData.summary.totalScores,
      },
      heatmap: heatmapAgg,
    };
  }, [profileData]);

  const loadMoreScores = async () => {
    if (!profileData?.page.nextCursor || loadingMore) return;
    setLoadingMore(true);
    setProfileError("");
    try {
      const response = await fetch(`/api/user/profile?limit=20&cursor=${encodeURIComponent(profileData.page.nextCursor)}`);
      const data = (await response.json()) as ProfileResponse & { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not load more history.");
      setProfileData((current) => current ? {
        ...data,
        scores: [...current.scores, ...data.scores],
      } : data);
    } catch {
      setProfileError("Could not load more history. Please try again.");
    } finally {
      setLoadingMore(false);
    }
  };

  const handleSaveUsername = async () => {
    if (!usernameInput || usernameInput.length < 3) {
      setUsernameError("Must be at least 3 characters.");
      return;
    }

    setIsSaving(true);
    setUsernameError("");

    try {
      const response = await fetch("/api/user/username", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: usernameInput,
          ...(siteKey ? { turnstileToken: usernameToken } : {}),
        }),
      });

      const data = (await response.json()) as { username?: string; error?: string };
      if (!response.ok) {
        setUsernameError(data.error || "Failed to update.");
      } else {
        setUsername(data.username ?? usernameInput);
        setIsEditingUsername(false);
        await refreshSession();
      }
    } catch {
      setUsernameError("An error occurred.");
    } finally {
      // Tokens are single-use; always request a fresh challenge.
      setUsernameWidgetKey((key) => key + 1);
      setUsernameToken(null);
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    if (logoutInFlight.current) return;
    logoutInFlight.current = true;
    setLoggingOut(true);
    setLogoutError("");
    try {
      const response = await requestLogout();
      if (!response.ok) {
        setLogoutError(response.message);
      } else {
        await refreshSession();
        navigate("/");
      }
    } finally {
      logoutInFlight.current = false;
      setLoggingOut(false);
    }
  };

  const handleLinkToken = useCallback((token: string | null) => setLinkToken(token), []);
  const handleUsernameToken = useCallback((token: string | null) => setUsernameToken(token), []);

  return (
    <div className="container mx-auto px-6 py-12 md:py-24 max-w-5xl">
      <div className="flex items-center gap-3 mb-12">
        <div className="w-8 h-[1px] bg-primary" />
        <span className="font-mono text-[10px] tracking-widest text-muted uppercase">
          Account & Progress
        </span>
      </div>

      {notice ? (
        <p
          role="status"
          className="mb-6 border border-success/40 bg-success/10 px-4 py-3 font-mono text-xs text-success"
        >
          {notice}
        </p>
      ) : null}
      {linkError ? (
        <p
          role="alert"
          className="mb-6 border border-red-500/40 bg-red-500/10 px-4 py-3 font-mono text-xs text-red-400"
        >
          {linkError}
        </p>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: User Identity */}
        <div className="md:col-span-1 border border-border rounded-2xl bg-background-2 p-8 flex flex-col items-center text-center">
          <div className="w-24 h-24 border border-primary rounded-full flex items-center justify-center mb-6 bg-background relative overflow-hidden">
            {user?.image ? (
                            <img src={user.image} alt={user.name || "Profile"} className="w-full h-full object-cover" />
            ) : (
              <User className="w-10 h-10 text-primary" />
            )}
            <div className="absolute inset-0 rounded-full border border-primary opacity-0" />
          </div>

          <h2 className="text-2xl font-medium tracking-tight uppercase mb-1">
            {user?.name || "Guest User"}
          </h2>

          {user?.email && (
            <span className="font-mono text-xs text-muted mb-4 block">{user.email}</span>
          )}

          {/* Username Editor */}
          {user && (
            <div className="w-full mb-6 text-left border rounded-xl border-border bg-background/70 p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="font-mono text-[10px] uppercase text-muted tracking-widest">
                  Public Username
                </span>
                {!isEditingUsername ? (
                  <button
                    onClick={() => setIsEditingUsername(true)}
                    className="text-primary hover:text-primary/80 transition-colors"
                    aria-label="Edit username"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setIsEditingUsername(false);
                      setUsernameInput(username || "");
                      setUsernameError("");
                    }}
                    className="text-muted hover:text-foreground transition-colors"
                    aria-label="Cancel username edit"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {!isEditingUsername ? (
                <div className="font-mono text-sm text-primary font-bold">
                  {username ? (
                    `@${username}`
                  ) : (
                    <span className="text-amber-500 font-normal">Not Set (Required for Leaderboard)</span>
                  )}
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={usernameInput}
                      onChange={(event) =>
                        setUsernameInput(event.target.value.replace(/[^a-zA-Z0-9_]/g, ""))
                      }
                      placeholder="Enter username..."
                      className="flex-1 rounded-lg bg-surface border border-border px-3 py-1.5 font-mono text-xs focus:outline-none focus:border-primary text-foreground"
                      maxLength={20}
                    />
                    <button
                      onClick={handleSaveUsername}
                      disabled={isSaving || (Boolean(siteKey) && !usernameToken)}
                      className="bg-primary text-background px-3 flex items-center justify-center hover:bg-primary/90 disabled:opacity-50"
                      aria-label="Save username"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                  {siteKey ? (
                    <TurnstileWidget
                      key={usernameWidgetKey}
                      siteKey={siteKey}
                      action="username"
                      onToken={handleUsernameToken}
                    />
                  ) : null}
                  {usernameError && (
                    <span className="font-mono text-[10px] text-red-500">{usernameError}</span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Connected accounts */}
          {user && (
            <div className="w-full mb-6 text-left border rounded-xl border-border bg-background/70 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Link2 className="w-3.5 h-3.5 text-primary" />
                <span className="font-mono text-[10px] uppercase text-muted tracking-widest">
                  Connected accounts
                </span>
              </div>
              <div className="flex flex-col gap-2">
                {PROVIDERS.map((provider) => {
                  const linked = linkedProviders.includes(provider.id);
                  return (
                    <div key={provider.id} className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-foreground">{provider.label}</span>
                      {linked ? (
                        <span className="font-mono text-[10px] uppercase tracking-widest text-success">
                          Linked
                        </span>
                      ) : linkingProvider === provider.id ? (
                        <button
                          type="button"
                          onClick={() => {
                            setLinkingProvider(null);
                            setLinkToken(null);
                          }}
                          className="font-mono text-[10px] uppercase tracking-widest text-muted hover:text-foreground"
                        >
                          Cancel
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setLinkingProvider(provider.id)}
                          className="font-mono text-[10px] uppercase tracking-widest text-primary hover:text-primary/80"
                        >
                          Link
                        </button>
                      )}
                    </div>
                  );
                })}
                {linkedProviders
                  .filter((provider) => !PROVIDERS.some((entry) => entry.id === provider))
                  .map((provider) => (
                    <div key={provider} className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-muted capitalize">{provider}</span>
                      <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
                        Legacy link
                      </span>
                    </div>
                  ))}
              </div>

              {linkingProvider ? (
                <form method="post" action="/api/auth/link" className="mt-3 flex flex-col gap-2">
                  <input type="hidden" name="provider" value={linkingProvider} />
                  {siteKey ? (
                    <TurnstileWidget
                      siteKey={siteKey}
                      action="link"
                      onToken={handleLinkToken}
                    />
                  ) : null}
                  <button
                    type="submit"
                    disabled={Boolean(siteKey) && !linkToken}
                    className="w-full font-mono text-[10px] uppercase tracking-widest py-2 border border-primary text-primary hover:bg-primary hover:text-background transition-colors disabled:opacity-50"
                  >
                    Continue to{" "}
                    {PROVIDERS.find((provider) => provider.id === linkingProvider)?.label}
                  </button>
                </form>
              ) : null}
              <p className="mt-3 font-mono text-[9px] text-muted leading-relaxed">
                Linking requires an explicit confirmation. Accounts are never merged because two
                profiles share an email address.
              </p>
            </div>
          )}

          <div className="font-mono text-xs text-muted border border-border/50 px-3 py-1 mb-6 inline-flex gap-2 bg-background">
            <span>Age:</span>
            <span className="text-foreground">{user ? "Not Set" : "N/A"}</span>
          </div>

          <span
            className={`font-mono text-[10px] tracking-widest uppercase mb-8 ${
              user ? "text-success" : "text-amber-500"
            }`}
          >
            Status: {user ? "Signed In" : "Guest Mode"}
          </span>

          {!user ? (
            <Link
              to="/login?redirect=%2Fprofile"
              className="w-full block font-mono text-xs tracking-widest text-center px-6 py-3 border border-border text-foreground rounded-xl hover:bg-primary hover:text-[#0E0F12] hover:border-primary transition-colors uppercase"
            >
              Login to Save Data
            </Link>
          ) : (
            <>
            {logoutError ? <p role="alert" className="mb-3 font-mono text-xs text-red-400">{logoutError}</p> : null}
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="w-full flex items-center justify-center gap-2 font-mono text-xs tracking-widest px-6 py-3 border border-border text-foreground rounded-xl hover:bg-destructive hover:text-[#0E0F12] hover:border-destructive transition-colors uppercase disabled:opacity-50"
            >
              <LogOut className="w-3.5 h-3.5" />
              {loggingOut ? "Signing out…" : "Sign out"}
            </button>
            </>
          )}
        </div>

        {/* Right Column: Telemetry Data */}
        <div className="md:col-span-2 flex flex-col gap-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border border-border rounded-2xl bg-background-2 p-6 flex flex-col">
              <div className="flex items-center gap-3 mb-4 text-muted">
                <Activity className="w-4 h-4" />
                <span className="font-mono text-[10px] tracking-widest uppercase">Avg Speed</span>
              </div>
              <div className="text-4xl font-mono text-primary">
                {stats?.avgWpm ?? "--"} <span className="text-sm text-muted">WPM</span>
              </div>
            </div>
            <div className="border border-border rounded-2xl bg-background-2 p-6 flex flex-col">
              <div className="flex items-center gap-3 mb-4 text-muted">
                <Target className="w-4 h-4" />
                <span className="font-mono text-[10px] tracking-widest uppercase">Avg Accuracy</span>
              </div>
              <div className="text-4xl font-mono text-primary">
                {stats?.avgAcc ?? "--"} <span className="text-sm text-muted">%</span>
              </div>
            </div>
            <div className="border border-border rounded-2xl bg-background-2 p-6 flex flex-col">
              <div className="flex items-center gap-3 mb-4 text-muted">
                <Award className="w-4 h-4" />
                <span className="font-mono text-[10px] tracking-widest uppercase">Tests Taken</span>
              </div>
              <div className="text-4xl font-mono text-primary">{stats?.tests ?? 0}</div>
            </div>
            <div className="border border-border rounded-2xl bg-background-2 p-6 flex flex-col">
              <div className="flex items-center gap-3 mb-4 text-muted">
                <Trophy className="w-4 h-4" />
                <span className="font-mono text-[10px] tracking-widest uppercase">Badges Unlocked</span>
              </div>
              <div className="text-4xl font-mono text-primary">
                {profileData?.achievements?.length ?? 0}
              </div>
            </div>
          </div>

          {/* Keyboard Heatmap */}
          <div className="border border-border rounded-2xl bg-background-2 p-8">
            <div className="flex items-center gap-3 mb-6">
              <Flame className="w-5 h-5 text-red-500" />
              <h3 className="text-xl font-medium tracking-tight uppercase">Keyboard Heatmap</h3>
            </div>
            <p className="font-mono text-xs text-muted mb-6">
              Keys highlighted in red are your most frequent errors.
            </p>

            <div className="flex flex-col items-center justify-center py-8 border border-dashed border-border/50 bg-background">
              {!user ? (
                <span className="font-mono text-xs tracking-widest uppercase text-muted">
                  Log in to view analytics.
                </span>
              ) : !profileData ? (
                <Clock className="w-5 h-5 text-muted animate-pulse" />
              ) : Object.keys(heatmap).length === 0 ? (
                <span className="font-mono text-xs tracking-widest uppercase text-muted">
                  No errors recorded yet. Play a test!
                </span>
              ) : (
                <div className="flex flex-wrap max-w-sm justify-center gap-2">
                  {Object.entries(heatmap)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 12)
                    .map(([key, count]) => (
                      <div
                        key={key}
                        className="flex flex-col items-center p-3 border border-red-500/20 bg-red-500/5"
                      >
                        <span className="font-mono text-lg font-bold text-foreground mb-1">
                          {key === " " ? "SPACE" : key}
                        </span>
                        <span className="font-mono text-[10px] text-red-400">{count} errors</span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>

          {profileError ? <p role="alert" className="font-mono text-xs text-red-400">{profileError}</p> : null}
          {profileData?.page.hasMore ? (
            <button
              type="button"
              onClick={loadMoreScores}
              disabled={loadingMore}
              className="self-start border border-border px-5 py-3 font-mono text-xs uppercase tracking-widest text-foreground hover:border-primary disabled:opacity-50"
            >
              {loadingMore ? "Loading…" : "Load more typing history"}
            </button>
          ) : null}

          {/* Trophy Case */}
          <div className="border border-border rounded-2xl bg-background-2 p-8">
            <h3 className="text-xl font-medium tracking-tight uppercase mb-6 flex items-center gap-3">
              <Trophy className="w-5 h-5 text-amber-400" /> Trophy Case
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {!user ? (
                <div className="col-span-full py-12 text-center text-muted border border-dashed border-border">
                  <span className="font-mono text-xs tracking-widest uppercase">
                    Log in to track badges.
                  </span>
                </div>
              ) : !profileData ? (
                <div className="col-span-full py-12 text-center text-muted border border-dashed border-border">
                  <Clock className="w-5 h-5 text-muted animate-pulse mx-auto" />
                </div>
              ) : profileData.achievements.length === 0 ? (
                <div className="col-span-full py-12 text-center text-muted border border-dashed border-border">
                  <span className="font-mono text-xs tracking-widest uppercase">
                    No badges yet. Start practicing!
                  </span>
                </div>
              ) : (
                profileData.achievements.map((achievement) => (
                  <div
                    key={achievement.id}
                    className="p-4 border border-amber-500/30 bg-amber-500/5 flex flex-col items-center text-center"
                  >
                    <Trophy className="w-8 h-8 text-amber-400 mb-3" />
                    <span className="font-mono text-xs uppercase tracking-widest text-foreground font-bold mb-1">
                      {achievement.badgeId.replace("_", " ")}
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
