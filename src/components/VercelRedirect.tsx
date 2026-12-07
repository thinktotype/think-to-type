"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Keyboard } from "lucide-react";
import {
  buildRedirectDestination,
  VERCEL_REDIRECT_DELAY_MS,
} from "@/lib/redirect-config";

export function VercelRedirect({ targetOrigin }: { targetOrigin: string | null }) {
  const [secondsLeft, setSecondsLeft] = useState(
    Math.ceil(VERCEL_REDIRECT_DELAY_MS / 1000),
  );

  useEffect(() => {
    if (!targetOrigin) return;
    const nextUrl = buildRedirectDestination(
      targetOrigin,
      window.location.pathname,
      window.location.search,
    );

    const countdown = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    const timer = setTimeout(() => {
      window.location.replace(nextUrl);
    }, VERCEL_REDIRECT_DELAY_MS);

    return () => {
      clearInterval(countdown);
      clearTimeout(timer);
    };
  }, [targetOrigin]);

  const handleManualRedirect = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!targetOrigin) return;
    event.preventDefault();
    const nextUrl = buildRedirectDestination(
      targetOrigin,
      window.location.pathname,
      window.location.search,
    );
    window.location.replace(nextUrl);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-background text-foreground">
      <div className="w-full max-w-lg border border-border bg-background-2 p-8 sm:p-10 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-primary" />

        <div className="flex items-center gap-3 mb-6">
          <Keyboard className="w-6 h-6 text-primary" />
          <span className="font-semibold text-lg tracking-widest uppercase">
            Think <span className="text-primary">to</span> Type
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-medium tracking-tight uppercase mb-3">
          {targetOrigin ? "Redirecting to Live Site" : "Live Link Not Set"}
        </h1>

        {targetOrigin ? (
          <>
            <p className="font-mono text-xs text-muted leading-relaxed mb-6">
              You are being transferred to the primary Think to Type deployment in{" "}
              <span className="text-primary font-bold">{secondsLeft}s</span>.
            </p>
            <a
              href={targetOrigin}
              onClick={handleManualRedirect}
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-background font-mono text-xs uppercase tracking-widest font-bold hover:bg-primary/90 transition-colors"
            >
              Continue Now <ArrowRight className="w-4 h-4" />
            </a>
          </>
        ) : (
          <p className="font-mono text-xs text-amber-300 leading-relaxed">
            Set <code className="text-foreground">NEXT_PUBLIC_LIVE_SITE_URL</code> in your
            Vercel project settings (or edit{" "}
            <code className="text-foreground">DEFAULT_LIVE_SITE_URL</code> in{" "}
            <code className="text-foreground">src/lib/redirect-config.ts</code>) to enable
            automatic redirect.
          </p>
        )}
      </div>
    </div>
  );
}
