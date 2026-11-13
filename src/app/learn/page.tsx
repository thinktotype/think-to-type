"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  CheckCircle2, Sparkles, Search, ArrowRight
} from "lucide-react";
import { ORDERED_CURRICULUM_LESSONS } from "@/lib/curriculum";

// Plant SVG Icons for different growth stages
const SeedIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 18C12 18 10 16 10 13C10 10 12 8 12 8C12 8 14 10 14 13C14 16 12 18 12 18Z" />
    <path d="M12 18V22" />
  </svg>
);

const SproutIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M7 20h10" />
    <path d="M10 20c5.5-1.5 5.5-5.5 5.5-8.5 0-2.5-2.5-4-2.5-4 0 0-1.5 3.5.5 6.5" />
    <path d="M10 20c-3-1-4-3.5-4-6.5 0-3 2.5-5 2.5-5 0 0-1 4 1 6" />
  </svg>
);

const PlantIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M7 20h10" />
    <path d="M12 20v-8" />
    <path d="M12 15c-3 0-5-2-5-5 0-2 2-3 2-3s1 2 1 4c0 2 2 2 2 2" />
    <path d="M12 12c3 0 5-2 5-5 0-2-2-3-2-3s-1 2-1 4c0 2-2 2-2 2" />
  </svg>
);

const BloomingIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M7 20h10" />
    <path d="M12 20v-8" />
    <path d="M12 15c-3 0-5-2-5-5 0-2 2-3 2-3s1 2 1 4c0 2 2 2 2 2" />
    <path d="M12 12c3 0 5-2 5-5 0-2-2-3-2-3s-1 2-1 4c0 2-2 2-2 2" />
    <circle cx="12" cy="5" r="2" fill="currentColor" opacity="0.5" />
    <circle cx="7" cy="8" r="1.5" fill="currentColor" opacity="0.5" />
    <circle cx="17" cy="8" r="1.5" fill="currentColor" opacity="0.5" />
  </svg>
);

const TreeIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 22v-8" />
    <path d="M6 14s-2-2-2-5c0-4 3-7 8-7s8 3 8 7c0 3-2 5-2 5" />
    <path d="M12 8v6" />
    <path d="M12 10l3-3" />
    <path d="M12 12l-3-3" />
  </svg>
);

export default function LearnPage() {
  const [selectedTrack, setSelectedTrack] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [completedSlugs, setCompletedSlugs] = useState<string[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("completedCurriculumLessons");
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          const knownSlugs = new Set(ORDERED_CURRICULUM_LESSONS.map(lesson => lesson.slug));
          setCompletedSlugs([...new Set(parsed.filter((slug): slug is string => typeof slug === "string" && knownSlugs.has(slug)))]);
        }
      }
    } catch {}
  }, []);

  const tracks = [
    { id: "ALL", label: "All Tracks" },
    { id: "Foundations", label: "Foundations" },
    { id: "Speed", label: "Speed & Rhythm" },
    { id: "Stories", label: "Stories & Lore" },
    { id: "Code", label: "Developer Code" },
  ];

  const filteredLessons = ORDERED_CURRICULUM_LESSONS.filter(lesson => {
    if (selectedTrack !== "ALL" && lesson.track !== selectedTrack) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        lesson.title.toLowerCase().includes(q) ||
        lesson.desc.toLowerCase().includes(q) ||
        lesson.track.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const completionPercentage = Math.round(
    (completedSlugs.length / Math.max(1, ORDERED_CURRICULUM_LESSONS.length)) * 100
  );

  const getPlantData = (percent: number) => {
    if (percent < 15) return { stage: "Seed", Icon: SeedIcon, desc: "A dormant seed in the soil. Start typing!", color: "text-amber-500" };
    if (percent < 35) return { stage: "Sprout", Icon: SproutIcon, desc: "Muscle memory is sprouting.", color: "text-emerald-400" };
    if (percent < 60) return { stage: "Seedling", Icon: PlantIcon, desc: "Roots are growing steady. Keep it up.", color: "text-primary" };
    if (percent < 85) return { stage: "Blooming", Icon: BloomingIcon, desc: "Flourishing! You're almost a master.", color: "text-primary" };
    return { stage: "Mature Tree", Icon: TreeIcon, desc: "Mastery achieved. Unshakable roots.", color: "text-primary" };
  };

  const plantData = getPlantData(completionPercentage);
  const PlantIconComp = plantData.Icon;

  return (
    <div className="container mx-auto px-6 py-12 md:py-20 max-w-6xl">
      {/* Track Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-8 h-[1px] bg-primary" />
        <span className="font-mono text-[10px] tracking-widest text-muted uppercase">
          Academy // Section 01
        </span>
      </div>

      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-12">
        <div className="flex-1">
          <h1 className="text-4xl md:text-5xl font-medium tracking-tight uppercase mb-4">
            Typing Curriculum
          </h1>
          <p className="text-muted text-base md:text-lg max-w-2xl leading-relaxed">
            Progress through structured finger-placement drills, high-frequency N-grams, developer code sequences, and branching interactive stories.
          </p>
        </div>

        {/* Progress & Plant Tracker Card */}
        <div className="border border-border bg-background-2 p-5 font-mono text-xs flex flex-col gap-4 min-w-[280px] shrink-0 relative overflow-hidden">
          {/* Animated Background Pulse for Plant */}
          <div
            className={`absolute -bottom-10 -right-10 w-40 h-40 rounded-full blur-3xl opacity-10 ${plantData.color.replace('text-', 'bg-')}`}
            aria-hidden="true"
          />

          <div className="flex items-center justify-between">
            <span className="text-foreground font-bold uppercase tracking-widest flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-primary" /> Curriculum
            </span>
            <span className="text-primary font-bold">{completionPercentage}%</span>
          </div>

          <div className="w-full h-2 bg-background border border-border/80 overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-700 ease-out"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>

          <div className="flex justify-between text-[11px] text-muted/80">
            <span>{completedSlugs.length} of {ORDERED_CURRICULUM_LESSONS.length} lessons completed</span>
          </div>

          {/* Progress is saved locally in this browser. */}
          <div className="mt-2 pt-4 border-t border-border/60">
            <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full border border-border bg-background flex items-center justify-center shrink-0 transition-colors duration-500 shadow-[0_0_15px_rgba(0,0,0,0.5)] ${plantData.color}`}>
                  <PlantIconComp className="w-6 h-6 drop-shadow-md" />
                </div>
                <div>
                  <div className={`font-bold uppercase tracking-widest text-[10px] mb-1 ${plantData.color}`}>
                    Stage: {plantData.stage}
                  </div>
                  <div className="text-muted/80 text-[10px] leading-tight">
                    {plantData.desc}
                  </div>
                </div>
            </div>
            <p className="text-[10px] text-muted/70 mt-3">Your lesson progress is saved on this device.</p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8 pb-6 border-b border-border">
        {/* Track Filter Pills */}
        <div className="flex flex-wrap items-center gap-1 bg-background-2 border border-border p-1">
          {tracks.map(t => (
            <button
              key={t.id}
              onClick={() => setSelectedTrack(t.id)}
              className={`px-4 py-2 font-mono text-xs uppercase tracking-widest transition-colors ${
                selectedTrack === t.id
                  ? "bg-primary text-background font-bold shadow-sm"
                  : "text-muted hover:text-foreground hover:bg-background"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search lessons & stories..."
            className="w-full pl-9 pr-4 py-2 bg-background-2 border border-border text-foreground font-mono text-xs placeholder:text-muted/60 focus:outline-none focus:border-primary transition-colors"
          />
        </div>
      </div>

      {/* Lessons Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredLessons.map(lesson => {
          const isDone = completedSlugs.includes(lesson.slug);

          return (
            <div
              key={lesson.slug}
              className="flex flex-col justify-between p-6 border border-border bg-background-2 group hover:border-primary transition-all duration-200 relative overflow-hidden"
            >
              {/* Highlight top bar on hover */}
              <div className="absolute top-0 left-0 w-full h-0.5 bg-primary opacity-0 group-hover:opacity-100 transition-opacity" />

              <div>
                {/* Top Badges */}
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="font-mono text-[10px] uppercase tracking-widest px-2.5 py-1 border border-border bg-background text-muted">
                    {lesson.track}
                  </span>

                  <div className="flex items-center gap-2">
                    {isDone && (
                      <span className="flex items-center gap-1 font-mono text-[10px] uppercase text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5">
                        <CheckCircle2 className="w-3 h-3" /> Mastered
                      </span>
                    )}
                    <span
                      className={`font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 border ${
                        lesson.difficulty === "Easy"
                          ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
                          : lesson.difficulty === "Medium"
                          ? "text-amber-400 border-amber-500/30 bg-amber-500/10"
                          : "text-red-400 border-red-500/30 bg-red-500/10"
                      }`}
                    >
                      {lesson.difficulty}
                    </span>
                  </div>
                </div>

                {/* Lesson Title */}
                <h3 className="text-xl font-medium tracking-tight uppercase mb-2 text-foreground group-hover:text-primary transition-colors">
                  {lesson.title}
                </h3>

                <p className="text-muted text-sm leading-relaxed mb-6 line-clamp-3">
                  {lesson.desc}
                </p>

                {/* Key anchors if present */}
                {lesson.targetKeys && lesson.targetKeys.length > 0 && (
                  <div className="mb-6">
                    <span className="font-mono text-[10px] uppercase text-muted tracking-widest block mb-2">
                      Target Focus Keys
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {lesson.targetKeys.map(k => (
                        <span
                          key={k}
                          className="font-mono text-xs px-2 py-0.5 border border-border/80 bg-background text-foreground"
                        >
                          {k}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Requirements & Action */}
              <div>
                <div className="flex items-center justify-between border-t border-border/60 pt-4 mb-4 font-mono text-[11px] text-muted">
                  <span>Target: {lesson.targetWpm} WPM</span>
                  <span>Accuracy: {lesson.minAccuracy}%</span>
                  <span>{lesson.duration}</span>
                </div>

                <Link
                  href={`/learn/${lesson.slug}`}
                  className="flex items-center justify-center gap-2 w-full font-mono text-xs tracking-widest uppercase px-6 py-3 border border-border bg-background text-foreground hover:bg-primary hover:text-background hover:border-primary transition-all font-bold"
                >
                  {isDone ? "Review Module" : lesson.isStory ? "Read & Type Story" : "Start Lesson"}{" "}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Banner */}
      <div className="mt-16 p-8 border border-border bg-background-2/60 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h4 className="font-mono text-sm uppercase tracking-widest text-primary mb-1">
            Freeform Practice Mode
          </h4>
          <p className="text-muted text-xs leading-relaxed max-w-xl">
            Want to test your overall speed with customizable timers, punctuation, and live telemetry graphs without guided drills?
          </p>
        </div>
        <Link
          href="/practice"
          className="px-6 py-3 bg-primary text-background font-mono text-xs uppercase tracking-widest font-bold hover:bg-primary/90 transition-transform whitespace-nowrap"
        >
          Launch Open Practice
        </Link>
      </div>
    </div>
  );
}
