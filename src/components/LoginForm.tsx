import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { LoaderCircle, ShieldCheck } from "lucide-react";
import { TurnstileWidget } from "@/components/TurnstileWidget";
import { ContourPattern, StarburstMark } from "@/components/TactileMotifs";

const providers = [
  { id: "google", label: "Continue with Google", mark: "G" },
  { id: "github", label: "Continue with GitHub", mark: "GH" },
];

export function LoginForm({
  siteKey,
  redirectTo,
  error,
  previewMode = false,
}: {
  siteKey: string;
  redirectTo: string;
  error: string;
  previewMode?: boolean;
}) {
  const [token, setToken] = useState<string | null>(null);
  const [pendingProvider, setPendingProvider] = useState<string | null>(null);
  const handleToken = useCallback((value: string | null) => setToken(value), []);

  return (
    <div className="bg-[var(--page-bg)] text-[var(--page-ink)] py-16 px-6 flex items-center justify-center min-h-[82vh] relative overflow-hidden">
      <ContourPattern stroke="currentColor" opacity={0.05} className="absolute inset-0 w-full h-full" />

      <div className="relative w-full max-w-md z-10">
        {/* Tilted Vermilion Accent Backing Frame */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-[28px] bg-[#FF6B2B] rotate-[-2.5deg] translate-y-2 pointer-events-none"
        />

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 280, damping: 24 }}
          className="relative rounded-[28px] bg-[var(--elevated-obsidian)] border border-[var(--elevated-obsidian-border)] text-[#F6EDD6] p-8 sm:p-10 shadow-2xl overflow-hidden"
        >
          <ContourPattern stroke="#F6EDD6" opacity={0.07} className="absolute inset-0 w-full h-full" />

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[#FF6B2B]">
                <ShieldCheck className="w-3.5 h-3.5" />
                Account Sign-In
              </div>
              <StarburstMark className="w-7 h-7 text-[#FF6B2B]" />
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold uppercase tracking-tight leading-none text-[#FFFDF7]">
              Save your progress
            </h1>
            <p className="text-[#EAE0C4]/80 text-sm leading-relaxed mt-3 mb-7">
              Sign in with Google or GitHub to track scores across devices and join the leaderboard. You can practice anytime without an account.
            </p>

            {previewMode ? (
              <p role="status" className="mb-4 rounded-xl bg-[#F4D35E] px-4 py-3 text-xs font-semibold text-[#171510] leading-relaxed">
                Preview sandbox mode: sign-in requires the live database and OAuth environment. All typing practice, lessons, and arcade games work without signing in.
              </p>
            ) : null}

            <form method="post" action="/api/auth/start" className="flex flex-col gap-3">
              <input type="hidden" name="redirect" value={redirectTo} />
              {siteKey ? (
                <div className="flex justify-center py-1">
                  <TurnstileWidget siteKey={siteKey} action="login" onToken={handleToken} />
                </div>
              ) : null}
              {providers.map(({ id, label, mark }) => (
                <button
                  key={id}
                  type="submit"
                  name="provider"
                  value={id}
                  disabled={previewMode || (Boolean(siteKey) && !token)}
                  onClick={() => setPendingProvider(id)}
                  className="flex items-center justify-center gap-3 w-full rounded-full text-sm font-semibold py-3.5 bg-[#F6EDD6] text-[#171510] hover:bg-white transition-all disabled:opacity-50 cursor-pointer shadow-md"
                >
                  {pendingProvider === id ? (
                    <LoaderCircle className="w-4 h-4 animate-spin" />
                  ) : (
                    <span className="font-mono text-xs w-6 h-6 rounded-full bg-[#171510] text-[#FF6B2B] flex items-center justify-center font-bold">
                      {mark}
                    </span>
                  )}
                  {pendingProvider === id ? "Connecting…" : label}
                </button>
              ))}
            </form>

            {error ? (
              <p role="alert" className="mt-4 text-center text-[#F87171] text-xs leading-relaxed">
                {error}
              </p>
            ) : null}

            <p className="mt-6 text-center text-[#EAE0C4]/65 text-xs leading-relaxed">
              Authentication is handled by Google or GitHub. Think to Type never sees or stores your password. New accounts require a verified email.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
