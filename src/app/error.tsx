"use client";

import Link from "next/link";
import { RotateCw } from "lucide-react";

type ErrorPageProps = {
  error: Error & { digest?: string };
  retry: () => void;
};

export default function ErrorPage({ retry }: ErrorPageProps) {
  return (
    <section role="alert" className="grid min-h-[70svh] place-items-center px-6 py-20">
      <div className="w-full max-w-2xl border border-border bg-background-2 p-7 sm:p-12">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-warning">
          Request interrupted // 500
        </p>
        <h1 className="mt-5 text-3xl font-semibold uppercase leading-tight tracking-tight sm:text-5xl">
          We hit a temporary problem.
        </h1>
        <p className="mt-5 max-w-xl leading-relaxed text-muted">
          The page couldn’t finish loading. Please try again or return to the home page.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => retry()}
            className="inline-flex min-h-12 items-center gap-2 bg-primary px-5 font-mono text-xs font-bold uppercase tracking-widest text-background transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            <RotateCw aria-hidden="true" className="h-4 w-4" />
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex min-h-12 items-center border border-border px-5 font-mono text-xs font-bold uppercase tracking-widest transition-colors hover:border-primary hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            Return home
          </Link>
        </div>
      </div>
    </section>
  );
}
