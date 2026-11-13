"use client";

import "./globals.css";
import Link from "next/link";

type GlobalErrorProps = {
  error: Error & { digest?: string };
  retry: () => void;
};

export default function GlobalError({ retry }: GlobalErrorProps) {
  return (
    <html lang="en">
      <body
        className="min-h-screen antialiased"
        style={{ backgroundColor: "#12110E", color: "#EEECE4", fontFamily: "system-ui, sans-serif" }}
      >
        <title>Service error | Think to Type</title>
        <main role="alert" className="grid min-h-screen place-items-center px-6 py-20">
          <section className="w-full max-w-2xl border border-white/10 bg-white/[0.03] p-7 sm:p-12">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#F4CA52]">
              System interrupted // 500
            </p>
            <h1 className="mt-5 text-3xl font-semibold uppercase leading-tight tracking-tight sm:text-5xl">
              Think to Type is having trouble.
            </h1>
            <p className="mt-5 max-w-xl leading-relaxed text-[#98968E]">
              We couldn’t load this page. Try again in a moment or return to the home page.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => retry()}
                className="min-h-12 bg-[#D8FF3E] px-5 font-mono text-xs font-bold uppercase tracking-widest text-[#12110E] hover:bg-[#D8FF3E]/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D8FF3E]"
              >
                Try again
              </button>
              <Link
                href="/"
                className="inline-flex min-h-12 items-center border border-white/10 px-5 font-mono text-xs font-bold uppercase tracking-widest hover:border-[#D8FF3E] hover:text-[#D8FF3E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D8FF3E]"
              >
                Return home
              </Link>
            </div>
          </section>
        </main>
      </body>
    </html>
  );
}
