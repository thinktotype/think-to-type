import { Component, type ErrorInfo, type ReactNode } from "react";
import { RotateCw } from "lucide-react";

type ErrorFallbackProps = {
  error?: Error & { digest?: string };
  retry: () => void;
};

export function ErrorFallback({ retry }: ErrorFallbackProps) {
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
          <a
            href="/"
            className="inline-flex min-h-12 items-center border border-border px-5 font-mono text-xs font-bold uppercase tracking-widest transition-colors hover:border-primary hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            Return home
          </a>
        </div>
      </div>
    </section>
  );
}

export function GlobalErrorFallback({ retry }: ErrorFallbackProps) {
  return (
    <main
      role="alert"
      className="grid min-h-screen place-items-center px-6 py-20"
      style={{ backgroundColor: "#12110E", color: "#EEECE4", fontFamily: "system-ui, sans-serif" }}
    >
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
          <a
            href="/"
            className="inline-flex min-h-12 items-center border border-white/10 px-5 font-mono text-xs font-bold uppercase tracking-widest hover:border-[#D8FF3E] hover:text-[#D8FF3E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D8FF3E]"
          >
            Return home
          </a>
        </div>
      </section>
    </main>
  );
}

export class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; error?: Error }
> {
  state: { hasError: boolean; error?: Error } = { hasError: false };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("UI error boundary caught:", error.name, info.componentStack ? "[stack redacted]" : "");
  }

  render() {
    if (this.state.hasError) {
      return <GlobalErrorFallback error={this.state.error} retry={() => window.location.reload()} />;
    }
    return this.props.children;
  }
}
