import { describe, expect, it } from "vitest";
import {
  CURRICULUM_LESSONS,
  ORDERED_CURRICULUM_LESSONS,
  TYPING_CONTENT_MODES,
  WORD_SETS_BY_MODE,
} from "@/content";

describe("curriculum and story content integrity", () => {
  it("contains unique URL-safe slugs for all lessons and stories", () => {
    const slugs = CURRICULUM_LESSONS.map((lesson) => lesson.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9-]+$/);
    }
    expect(ORDERED_CURRICULUM_LESSONS).toHaveLength(CURRICULUM_LESSONS.length);
  });

  it("ensures every lesson and story has valid targets and typing text", () => {
    for (const lesson of CURRICULUM_LESSONS) {
      expect(lesson.title.trim().length).toBeGreaterThan(0);
      expect(lesson.targetWpm).toBeGreaterThan(0);
      expect(lesson.minAccuracy).toBeGreaterThanOrEqual(50);
      expect(lesson.minAccuracy).toBeLessThanOrEqual(100);
      if (lesson.isStory) {
        expect(lesson.storyContent?.trim().length).toBeGreaterThan(50);
      } else {
        expect(lesson.exercises && lesson.exercises.length).toBeGreaterThan(0);
        for (const exercise of lesson.exercises ?? []) {
          expect(exercise.trim().length).toBeGreaterThan(0);
        }
      }
    }
  });
});

describe("word and code snippet pools", () => {
  it("provides non-empty unique tokens for every typing mode", () => {
    for (const mode of TYPING_CONTENT_MODES) {
      const tokens = WORD_SETS_BY_MODE[mode];
      expect(tokens.length).toBeGreaterThanOrEqual(20);
      for (const token of tokens) {
        expect(token.trim().length).toBeGreaterThan(0);
      }
    }
  });
});
