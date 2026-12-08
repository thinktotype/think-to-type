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
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.035]">
        <div className="h-full w-full bg-[linear-gradient(rgba(216,255,62,1)_1px,transparent_1px),linear-gradient(90deg,rgba(216,255,62,1)_1px,transparent_1px)] bg-[size:40px_40px]" />
      </div>

      <div className="relative w-full max-w-3xl border border-border bg-background-2 p-7 shadow-2xl sm:p-12">
        <div className="mb-8 flex items-center gap-3 font-mono text-xs font-bold uppercase tracking-[0.2em] text-primary">
          <span className="h-px w-8 bg-primary" />
          Route not found // 404
        </div>

        <div className="mb-5 flex items-center gap-4 text-primary">
          <Keyboard aria-hidden="true" className="h-8 w-8" />
          <span aria-hidden="true" className="font-mono text-5xl font-semibold tracking-tight sm:text-7xl">404</span>
        </div>

        <h1 className="max-w-xl text-3xl font-semibold uppercase leading-tight tracking-tight sm:text-5xl">
          This key didn’t open a page.
        </h1>
        <p className="mt-5 max-w-xl leading-relaxed text-muted">
          The address may be outdated or mistyped. Choose a safe route back into your practice.
        </p>

        <div className="mt-9 flex flex-wrap gap-3">
          <Link
            to="/"
            className="inline-flex min-h-12 items-center gap-2 bg-primary px-5 font-mono text-xs font-bold uppercase tracking-widest text-background transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back to home
          </Link>
          <Link
            to="/practice"
            className="inline-flex min-h-12 items-center border border-border px-5 font-mono text-xs font-bold uppercase tracking-widest transition-colors hover:border-primary hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            Start practicing
          </Link>
        </div>
      </div>
    </section>
  );
}
