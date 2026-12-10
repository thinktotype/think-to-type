import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export function NotFoundPage() {
  const { pathname } = useLocation();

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
    <section className="min-h-[78svh] bg-[var(--page-bg)] text-[var(--page-ink)] px-6 py-16 flex items-center justify-center">
      <div className="w-full max-w-lg rounded-2xl bg-[var(--elevated-obsidian)] text-[#F6EDD6] p-8 sm:p-10 text-center border border-[var(--elevated-obsidian-border)] shadow-lg">
        <div className="mx-auto mb-6 w-full max-w-[300px] rounded-xl overflow-hidden bg-[#F6EDD6]">
          <img
            src="/404-broken-wire.svg"
            alt="Open-source illustration of a keycap mascot holding two ends of a broken keyboard wire"
            width={560}
            height={420}
            className="w-full h-auto block"
          />
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#FFFDF7]">
          404 — Page not found
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-[#EAE0C4]/80">
          This key didn’t open a page. Try heading back home or starting a typing test.
        </p>

        <div className="mt-4 inline-block rounded-lg bg-black/40 px-3 py-1.5 font-mono text-xs text-[#F4D35E] max-w-full truncate">
          {pathname || "/"}
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#FF6B2B] px-6 py-3 text-sm font-bold text-[#171510] hover:bg-[#FF844D] transition-colors"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back to home
          </Link>
          <Link
            to="/practice"
            className="inline-flex items-center rounded-full bg-[#F6EDD6] px-6 py-3 text-sm font-semibold text-[#171510] hover:bg-white transition-colors"
          >
            Start practicing
          </Link>
        </div>
      </div>
    </section>
  );
}
