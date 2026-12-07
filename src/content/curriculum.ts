import { DRILL_LESSONS } from "./lessons";
import { STORY_LESSONS } from "./stories";

export interface LessonExercise {
  text: string;
  instruction?: string;
}

export interface Lesson {
  slug: string;
  title: string;
  track: "Foundations" | "Speed" | "Stories" | "Code";
  difficulty: "Easy" | "Medium" | "Hard";
  duration: string;
  targetWpm: number;
  minAccuracy: number;
  desc: string;
  targetKeys?: string[];
  fingerGuide?: string;
  isStory?: boolean;
  storyContent?: string;
  exercises?: string[];
  learningStep?: string;
}

export const CURRICULUM_LESSONS: Lesson[] = [
  ...DRILL_LESSONS,
  ...STORY_LESSONS,
];

// A guided beginner path comes first; the remaining specialist drills follow it.
const guidedOrder = [
  "home-row-posture", "home-row-anchors", "newbie-index-isolation",
  "newbie-middle-ring", "home-row-pinkies", "home-row-gh", "home-row-full",
  "top-row-dei", "top-row-rtu", "top-row-ty", "top-row-wo", "top-row-qp",
  "top-row-outer", "bottom-row-cvm", "bottom-row-vm", "bottom-row-b-comma",
  "bottom-row-x-period", "bottom-row-z-slash", "bottom-row-outer", "number-row",
];

export const ORDERED_CURRICULUM_LESSONS = [...CURRICULUM_LESSONS].sort((a, b) => {
  const aIndex = guidedOrder.indexOf(a.slug);
  const bIndex = guidedOrder.indexOf(b.slug);
  if (aIndex === -1 && bIndex === -1) return CURRICULUM_LESSONS.indexOf(a) - CURRICULUM_LESSONS.indexOf(b);
  if (aIndex === -1) return 1;
  if (bIndex === -1) return -1;
  return aIndex - bIndex;
});
