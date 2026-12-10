import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Keyboard } from "lucide-react";

export function NotFoundPage() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "404 — Page not found | Think to Type";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => {
      document.title = previousTitle;
      meta.remove();
    };
  }, []);

  return (
    <section className="relative grid min-h-[70svh] place-items-center overflow-hidden px-6 py-20">
      <div className="relative w-full max-w-2xl rounded-2xl border border-border bg-background-2 p-8 sm:p-12">
        <div className="mb-6 flex items-center gap-3 font-mono text-xs text-primary">
          <Keyboard aria-hidden="true" className="h-5 w-5" />
          <span>404 — Page not found</span>
        </div>

        <h1 className="max-w-xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
          This key didn’t open a page.
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
          The address may be outdated or mistyped. Choose a safe route back into your practice.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-[#0E0F12] transition-colors hover:bg-burn"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back to home
          </Link>
          <Link
            to="/practice"
            className="inline-flex items-center rounded-xl bg-surface border border-border px-5 py-3 text-sm font-medium transition-colors hover:border-primary/50 hover:bg-surface-2"
          >
            Start practicing
          </Link>
        </div>
      </div>
    </section>
  );
}
