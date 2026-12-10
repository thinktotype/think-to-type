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
    <section className="relative grid min-h-[75svh] place-items-center overflow-hidden px-6 py-20 bg-[#F6EDD6] text-[#171510]">
      <div className="relative w-full max-w-2xl rounded-3xl bg-[#171510] text-[#F6EDD6] p-8 sm:p-12 shadow-2xl">
        <div className="mb-6 flex items-center gap-3 font-mono text-xs text-[#FF6B2B]">
          <Keyboard aria-hidden="true" className="h-5 w-5" />
          <span>404 — Page not found</span>
        </div>

        <h1 className="max-w-xl text-3xl font-bold uppercase leading-tight tracking-tight sm:text-4xl text-[#FFFDF7]">
          This key didn’t open a page.
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#EAE0C4]/80">
          The address may be outdated or mistyped. Choose a safe route back into your practice.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#FF6B2B] px-6 py-3 text-sm font-bold text-[#171510] transition-colors hover:bg-[#FF844D]"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back to home
          </Link>
          <Link
            to="/practice"
            className="inline-flex items-center rounded-full bg-[#F6EDD6] px-6 py-3 text-sm font-semibold text-[#171510] transition-colors hover:bg-white"
          >
            Start practicing
          </Link>
        </div>
      </div>
    </section>
  );
}
