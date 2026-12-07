import { describe, expect, it } from "vitest";
import { ARCADE_GAMES, getArcadeGameBySlug } from "@/modules/arcade/registry";

describe("arcade game module registry", () => {
  it("registers all core arcade games with unique URL-safe slugs", () => {
    const slugs = ARCADE_GAMES.map((game) => game.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9-]+$/);
      expect(getArcadeGameBySlug(slug)?.slug).toBe(slug);
    }
    expect(slugs).toEqual(
      expect.arrayContaining([
        "typing-ninja",
        "word-race",
        "asteroid-defense",
        "word-puzzle",
        "number-game",
      ]),
    );
  });

  it("returns undefined for unknown game slugs", () => {
    expect(getArcadeGameBySlug("unknown-arcade-game")).toBeUndefined();
  });
});
