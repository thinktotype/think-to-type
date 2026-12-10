import { useEffect } from "react";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { buildRedirectDestination } from "@/lib/redirect-config";

export function VercelRedirect({ targetOrigin }: { targetOrigin: string | null }) {
  useEffect(() => {
    if (!targetOrigin) return;
    const nextUrl = buildRedirectDestination(
      targetOrigin,
      window.location.pathname,
      window.location.search,
    );
    window.location.replace(nextUrl);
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
      <div className="w-full max-w-lg rounded-2xl border border-border bg-background-2 p-8 sm:p-10 relative overflow-hidden">
        <div className="flex items-center gap-2.5 mb-6">
          <span className="w-8 h-8 rounded-lg bg-surface border border-border flex items-center justify-center overflow-hidden">
            <BrandLogo className="w-full h-full rounded-md" />
          </span>
          <span className="font-semibold text-base tracking-tight text-foreground">
            Think to Type
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight mb-3">
          {targetOrigin ? "Redirecting..." : "Live Link Not Set"}
        </h1>

        {targetOrigin ? (
          <>
            <p className="text-sm text-muted leading-relaxed mb-6">
              Opening Think to Type...
            </p>
            <a
              href={targetOrigin}
              onClick={handleManualRedirect}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-[#0E0F12] text-sm font-semibold hover:bg-burn transition-colors"
            >
              Continue Now <ArrowRight className="w-4 h-4" />
            </a>
          </>
        ) : (
          <p className="text-sm text-warning leading-relaxed">
            Set <code className="text-foreground">VITE_LIVE_SITE_URL</code> in your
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
