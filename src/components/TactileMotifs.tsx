import { useId } from "react";
import { motion } from "framer-motion";

interface ContourPatternProps {
  stroke?: string;
  opacity?: number;
  className?: string;
}

/** Subtle organic topographic contour pattern used on poster and obsidian feature panels. */
export function ContourPattern({
  stroke = "#FFFFFF",
  opacity = 0.1,
  className = "",
}: ContourPatternProps) {
  const patternId = useId();

  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      viewBox="0 0 400 400"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern
          id={patternId}
          width="160"
          height="160"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M-20 40 C 30 10, 80 70, 140 35 C 170 18, 190 50, 220 40"
            fill="none"
            stroke={stroke}
            strokeOpacity={opacity}
            strokeWidth="1.6"
          />
          <path
            d="M-10 95 C 40 60, 95 130, 155 88 C 180 72, 200 105, 220 95"
            fill="none"
            stroke={stroke}
            strokeOpacity={opacity * 0.85}
            strokeWidth="1.4"
          />
          <path
            d="M15 150 C 55 110, 115 165, 175 135"
            fill="none"
            stroke={stroke}
            strokeOpacity={opacity * 0.7}
            strokeWidth="1.2"
          />
        </pattern>
      </defs>
      <rect width="400" height="400" fill={`url(#${patternId})`} />
    </svg>
  );
}

interface StarburstMarkProps {
  className?: string;
  spin?: boolean;
}

/** Four-point poster starburst mark referencing precision rhythm. */
export function StarburstMark({ className = "w-10 h-10 text-[#FF6B2B]", spin = true }: StarburstMarkProps) {
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      fill="currentColor"
      className={className}
      animate={spin ? { rotate: 360 } : undefined}
      transition={spin ? { duration: 18, repeat: Infinity, ease: "linear" } : undefined}
    >
      <path d="M32 2 C34.5 22 42 29.5 62 32 C42 34.5 34.5 42 32 62 C29.5 42 22 34.5 2 32 C22 29.5 29.5 22 32 2 Z" />
    </motion.svg>
  );
}
