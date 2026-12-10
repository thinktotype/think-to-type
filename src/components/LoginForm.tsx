import { useCallback, useState } from "react";
import { LoaderCircle, ShieldCheck } from "lucide-react";
import { TurnstileWidget } from "@/components/TurnstileWidget";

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
    <div className="container mx-auto px-6 py-20 flex items-center justify-center min-h-[75vh]">
      <div className="w-full max-w-md rounded-2xl border border-border bg-background-2 p-8 relative overflow-hidden">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-primary mb-2">
            <ShieldCheck className="w-4 h-4" />
            <span className="font-mono text-xs tracking-wide">Account Sign-In</span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">Save your progress</h1>
          <p className="text-muted text-sm leading-relaxed mt-3">
            Sign in with Google or GitHub to track scores across devices and join the public leaderboard. You can practice anytime without an account.
          </p>
        </div>

        {previewMode ? (
          <p role="status" className="mb-4 rounded-xl border border-warning/40 bg-warning/10 px-4 py-3 text-xs text-warning leading-relaxed">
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
              className="flex items-center justify-center gap-3 w-full rounded-xl text-sm font-medium py-3.5 bg-surface border border-border text-foreground hover:bg-surface-2 hover:border-primary/50 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {pendingProvider === id ? (
                <LoaderCircle className="w-4 h-4 animate-spin" />
              ) : (
                <span className="font-mono text-xs w-5 text-center font-bold text-primary">{mark}</span>
              )}
              {pendingProvider === id ? "Connecting…" : label}
            </button>
          ))}
        </form>

        {error ? (
          <p role="alert" className="mt-4 text-center text-destructive text-xs leading-relaxed">
            {error}
          </p>
        ) : null}

        <p className="mt-6 text-center text-muted text-xs leading-relaxed">
          Authentication is handled by Google or GitHub. Think to Type never sees or stores your password. New accounts require a verified email.
        </p>
      </div>
    </div>
  );
}
