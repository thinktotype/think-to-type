"use client";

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
    <div className="container mx-auto px-6 py-24 flex items-center justify-center min-h-[80vh]">
      <div className="w-full max-w-md border border-border bg-background-2 p-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-primary" />
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <ShieldCheck className="w-5 h-5 text-primary" />
            <span className="font-mono text-[10px] tracking-widest text-muted uppercase">
              Secure account sign-in
            </span>
          </div>
          <h1 className="text-3xl font-medium tracking-tight uppercase">Save your progress</h1>
          <p className="text-muted text-sm leading-relaxed font-mono mt-4">
            Sign in with Google or GitHub to save your profile, scores, and learning progress. You
            can practice without an account.
          </p>
        </div>

        {previewMode ? (
          <p role="status" className="mb-4 border border-amber-500/40 bg-amber-500/10 px-4 py-3 font-mono text-xs text-amber-300 leading-relaxed">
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
              className="flex items-center justify-center gap-3 w-full font-mono text-xs tracking-widest uppercase py-4 border border-border text-foreground hover:bg-background hover:border-primary transition-colors disabled:opacity-50"
            >
              {pendingProvider === id ? (
                <LoaderCircle className="w-4 h-4 animate-spin" />
              ) : (
                <span className="w-5 text-center font-bold">{mark}</span>
              )}
              {pendingProvider === id ? "Connecting…" : label}
            </button>
          ))}
        </form>

        {error ? (
          <p role="alert" className="mt-4 text-center text-red-500 font-mono text-xs leading-relaxed">
            {error}
          </p>
        ) : null}

        <p className="mt-6 text-center text-muted font-mono text-[10px] leading-relaxed">
          Authentication is handled by Google or GitHub. Think to Type never sees or stores your
          provider password. New accounts require a verified email address.
        </p>
      </div>
    </div>
  );
}
