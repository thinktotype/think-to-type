"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { LoaderCircle, ShieldCheck } from "lucide-react";

const providers = [
  { id: "google", label: "Continue with Google" },
  { id: "github", label: "Continue with GitHub" },
  { id: "discord", label: "Continue with Discord" },
];

export default function LoginPage() {
  const [pendingProvider, setPendingProvider] = useState<string | null>(null);
  const [error, setError] = useState("");

  const startSignIn = async (provider: string) => {
    setPendingProvider(provider);
    setError("");
    try {
      await signIn(provider, { redirectTo: "/profile" });
    } catch {
      setError("Sign-in could not start. Please try again.");
      setPendingProvider(null);
    }
  };

  return (
    <div className="container mx-auto px-6 py-24 flex items-center justify-center min-h-[80vh]">
      <div className="w-full max-w-md border border-border bg-background-2 p-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-primary" />
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <ShieldCheck className="w-5 h-5 text-primary" />
            <span className="font-mono text-[10px] tracking-widest text-muted uppercase">Secure account sign-in</span>
          </div>
          <h1 className="text-3xl font-medium tracking-tight uppercase">Save your progress</h1>
          <p className="text-muted text-sm leading-relaxed font-mono mt-4">
            Sign in with a trusted provider to save your profile, scores, and learning progress. You can practice without an account.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {providers.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              disabled={pendingProvider !== null}
              onClick={() => void startSignIn(id)}
              className="flex items-center justify-center gap-3 w-full font-mono text-xs tracking-widest uppercase py-4 border border-border text-foreground hover:bg-background hover:border-primary transition-colors disabled:opacity-50"
            >
              {pendingProvider === id ? <LoaderCircle className="w-4 h-4 animate-spin" /> : <span className="w-4 text-center font-bold">{id === "google" ? "G" : id === "github" ? "GH" : "D"}</span>}
              {pendingProvider === id ? "Connecting…" : label}
            </button>
          ))}
        </div>
        {error && <p role="alert" className="mt-4 text-center text-destructive font-mono text-xs">{error}</p>}
        <p className="mt-6 text-center text-muted font-mono text-[10px] leading-relaxed">
          Authentication is handled by your selected provider. Think to Type does not ask for or store your provider password.
        </p>
      </div>
    </div>
  );
}
