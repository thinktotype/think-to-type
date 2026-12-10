import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, BookOpen, Gamepad2, Target, Unplug } from "lucide-react";
import { ContourPattern, StarburstMark } from "@/components/TactileMotifs";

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
    <section className="relative bg-[#F6EDD6] text-[#171510] min-h-[82svh] py-14 md:py-20 px-6 md:px-12 flex items-center overflow-hidden">
      <ContourPattern stroke="#171510" opacity={0.05} className="absolute inset-0 w-full h-full" />

      <div className="relative z-10 max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left: Crisp 404 Error Diagnostics & Navigation */}
        <div className="lg:col-span-6">
          <div className="flex items-center gap-3 mb-5">
            <StarburstMark className="w-7 h-7 text-[#FF6B2B]" />
            <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#FF6B2B]">
              HTTP 404 · Connection Severed
            </span>
          </div>

          <h1 className="text-5xl sm:text-6xl xl:text-7xl font-bold uppercase leading-[0.92] tracking-tight text-[#171510] mb-5">
            Broken Wire.
            <br />
            <span className="text-[#FF6B2B]">Page Not Found.</span>
          </h1>

          <p className="text-base sm:text-lg text-[#171510]/80 leading-relaxed max-w-xl mb-6">
            This key didn’t open a page. Check the address or plug straight back into a live typing session below.
          </p>

          <div className="inline-flex items-center gap-2.5 rounded-xl bg-[#171510] text-[#F6EDD6] px-4 py-2.5 font-mono text-xs mb-8 max-w-full overflow-hidden">
            <Unplug className="w-4 h-4 text-[#FF6B2B] shrink-0" />
            <span className="text-[#EAE0C4]/70 shrink-0">Requested path:</span>
            <code className="text-[#F4D35E] truncate">{pathname || "/"}</code>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full bg-[#FF6B2B] px-6 py-3.5 text-sm font-bold text-[#171510] transition-colors hover:bg-[#FF844D] shadow-md"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              Back to home
            </Link>
            <Link
              to="/practice"
              className="inline-flex items-center gap-2 rounded-full bg-[#171510] px-6 py-3.5 text-sm font-semibold text-[#F6EDD6] transition-colors hover:bg-black"
            >
              <Target aria-hidden="true" className="h-4 w-4 text-[#FF6B2B]" />
              Start practicing
            </Link>
            <Link
              to="/learn"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#171510]/20 bg-[#FFFDF7] px-5 py-3.5 text-xs font-mono font-bold uppercase tracking-wider text-[#171510] hover:border-[#171510] transition-colors"
            >
              <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
              Academy
            </Link>
            <Link
              to="/games"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#171510]/20 bg-[#FFFDF7] px-5 py-3.5 text-xs font-mono font-bold uppercase tracking-wider text-[#171510] hover:border-[#2563EB] transition-colors"
            >
              <Gamepad2 aria-hidden="true" className="h-3.5 w-3.5 text-[#2563EB]" />
              Arcade
            </Link>
          </div>
        </div>

        {/* Right: Open-Source Broken Wire Illustration Card */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <motion.div
            whileHover={{ rotate: 0, y: -6 }}
            transition={{ type: "spring", stiffness: 280, damping: 22 }}
            className="relative w-full max-w-lg rounded-[32px] bg-[#171510] p-4 sm:p-5 rotate-[-1.5deg] shadow-[0_28px_60px_-20px_rgba(23,21,16,0.55)] border border-[#171510]"
          >
            <div className="flex items-center justify-between px-2 pb-3 font-mono text-[11px] uppercase tracking-widest text-[#EAE0C4]/75">
              <span>Signal Diagnostic · Error 404</span>
              <span className="rounded-full bg-[#FF6B2B] px-2.5 py-0.5 text-[10px] font-bold text-[#171510]">
                Unplugged
              </span>
            </div>

            <div className="rounded-2xl overflow-hidden bg-[#F6EDD6]">
              <img
                src="/404-broken-wire.svg"
                alt="Open-source illustration of a keycap mascot holding two ends of a broken keyboard wire"
                width={560}
                height={420}
                className="w-full h-auto block"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
