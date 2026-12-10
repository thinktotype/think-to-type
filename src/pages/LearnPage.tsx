import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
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

export function LearnPage() {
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
          Curriculum & Stories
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
        <div className="rounded-2xl border border-border bg-background-2 p-5 font-mono text-xs flex flex-col gap-4 min-w-[280px] shrink-0 relative overflow-hidden">
          {/* Animated Background Pulse for Plant */}
          

          <div className="flex items-center justify-between">
            <span className="text-foreground font-bold uppercase tracking-widest flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-primary" /> Curriculum
            </span>
            <span className="text-primary font-bold">{completionPercentage}%</span>
          </div>

          <div className="w-full h-2.5 rounded-full bg-background border border-border/80 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${completionPercentage}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
              className="h-full bg-primary rounded-full"
            />
          </div>

          <div className="flex justify-between text-[11px] text-muted/80">
            <span>{completedSlugs.length} of {ORDERED_CURRICULUM_LESSONS.length} lessons completed</span>
          </div>

          {/* Progress is saved locally in this browser. */}
          <div className="mt-2 pt-4 border-t border-border/60">
            <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full border border-border bg-background flex items-center justify-center shrink-0 transition-colors duration-500  ${plantData.color}`}>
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
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-background-2 border border-border p-1">
          {tracks.map(t => {
            const active = selectedTrack === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setSelectedTrack(t.id)}
                className={`relative px-4 py-2 font-mono text-xs uppercase tracking-widest transition-colors cursor-pointer ${
                  active ? "text-[#0E0F12] font-semibold" : "text-muted rounded-lg hover:text-foreground"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="learn-track-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-primary"
                  />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search lessons & stories..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-background-2 border border-border text-foreground font-mono text-xs placeholder:text-muted/60 focus:outline-none focus:border-primary transition-colors"
          />
        </div>
      </div>

      {/* Lessons Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredLessons.map((lesson, idx) => {
          const isDone = completedSlugs.includes(lesson.slug);

          return (
            <motion.div
              key={lesson.slug}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -6 }}
              transition={{
                opacity: { duration: 0.25, delay: Math.min(idx * 0.03, 0.25) },
                y: { type: "spring", stiffness: 360, damping: 24 },
              }}
              className="rounded-2xl flex flex-col justify-between p-6 border border-border bg-background-2 group hover:border-primary/60 hover:shadow-[0_22px_45px_-22px_rgba(242,100,48,0.35)] transition-colors duration-200 relative overflow-hidden"
            >
              {/* Highlight top bar on hover */}
              <div className="absolute top-0 left-0 w-full h-1 bg-primary scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300" />

              <div>
                {/* Top Badges */}
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="rounded-lg font-mono text-[10px] uppercase tracking-widest px-2.5 py-1 border border-border bg-background text-muted">
                    {lesson.track}
                  </span>

                  <div className="flex items-center gap-2">
                    {isDone && (
                      <span className="rounded-lg flex items-center gap-1 font-mono text-[10px] uppercase text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5">
                        <CheckCircle2 className="w-3 h-3" /> Mastered
                      </span>
                    )}
                    <span
                      className={`rounded-lg font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 border ${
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

                {/* Key anchors if present (sculpted mini 3D caps) */}
                {lesson.targetKeys && lesson.targetKeys.length > 0 && (
                  <div className="mb-6">
                    <span className="font-mono text-[10px] uppercase text-muted tracking-widest block mb-2">
                      Target Focus Keys
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {lesson.targetKeys.map(k => (
                        <span
                          key={k}
                          className="rounded-md font-mono text-xs px-2.5 py-1 border border-border/90 border-b-[3px] bg-surface text-foreground group-hover:border-primary/50 transition-colors"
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
                  to={`/learn/${lesson.slug}`}
                  className="flex items-center justify-center gap-2 w-full rounded-xl font-mono text-xs tracking-wider uppercase px-6 py-3 border border-border bg-surface text-foreground hover:bg-primary hover:text-[#0E0F12] hover:border-primary transition-all font-bold"
                >
                  {isDone ? "Review Module" : lesson.isStory ? "Read & Type Story" : "Start Lesson"}{" "}
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Footer Banner */}
      <div className="mt-16 rounded-2xl p-8 border border-border bg-background-2 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h4 className="font-mono text-sm uppercase tracking-widest text-primary mb-1">
            Freeform Practice Mode
          </h4>
          <p className="text-muted text-xs leading-relaxed max-w-xl">
            Want to test your overall speed with customizable timers, punctuation, and live telemetry graphs without guided drills?
          </p>
        </div>
        <Link
          to="/practice"
          className="px-6 py-3 rounded-xl bg-primary text-[#0E0F12] font-mono text-xs uppercase tracking-wider font-semibold hover:bg-burn transition-transform whitespace-nowrap"
        >
          Launch Open Practice
        </Link>
      </div>
    </div>
  );
}
