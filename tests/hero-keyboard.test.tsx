import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { BrandLogo } from "@/components/BrandLogo";
import { HeroKeyboardStage } from "@/components/HeroKeyboardStage";
import { GamesHubPage } from "@/pages/GamesHubPage";
import { HomePage } from "@/pages/HomePage";
import { NotFoundPage } from "@/pages/NotFoundPage";

describe("HomePage and interactive 3D HeroKeyboardStage", () => {
  it("renders the 3D mechanical keyboard deck with sculpted keys and telemetry without a glowing preview dot", () => {
    const html = renderToStaticMarkup(createElement(HeroKeyboardStage));

    expect(html).toContain("Keystroke Preview");
    expect(html).toContain("WPM");
    expect(html).toContain("ACC");
    expect(html).toContain("Space");
    expect(html).toContain(">F<");
    expect(html).toContain(">J<");
    expect(html).toContain("perspective-keyboard");
    expect(html).not.toContain("shadow-[0_0_10px_#FF6B2B]");
  });

  it("renders HomePage with restored background photo, navigable bottom-left mode tabs, and animated showcases", () => {
    const html = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(HomePage)));

    expect(html).toContain("Build steady speed.");
    expect(html).toContain("Start Typing Test");
    expect(html).toContain("Browse Lessons");
    expect(html).toContain('href="/practice"');
    expect(html).toContain('href="/learn"');
    expect(html).toContain('href="/games"');
    expect(html).toContain("Five Playable Arcade Modes");
    expect(html).toContain("photo-1516321318423-f06f85e504b3");
    expect(html).not.toContain("#D8FF3E");
    expect(html).not.toContain("SYSTEM ARCHITECTURE");
    expect(html).not.toContain("PROPRIETARY ENGINE");
  });

  it("renders GamesHubPage with blue theme, spotlight stage, and horizontal snap reel", () => {
    const html = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(GamesHubPage)));

    expect(html).toContain("Typing<br/>Arcade");
    expect(html).toContain("bg-[#2563EB]");
    expect(html).toContain("snap-x");
    expect(html).toContain("Typing Ninja");
    expect(html).toContain("Word Race");
    expect(html).toContain("Asteroid Defense");
    expect(html).toContain("Word Puzzle");
    expect(html).toContain("Number Matrix");
    expect(html).not.toContain("Skill Games");
  });

  it("renders BrandLogo using WebP primary source with PNG fallback", () => {
    const html = renderToStaticMarkup(createElement(BrandLogo));

    expect(html).toContain('type="image/webp"');
    expect(html).toContain('srcSet="/fav_icon.webp"');
    expect(html).toContain('src="/fav_icon.png"');
  });

  it("renders NotFoundPage centered with broken wire open-source image and safe recovery links", () => {
    const html = renderToStaticMarkup(
      createElement(MemoryRouter, { initialEntries: ["/missing-route"] }, createElement(NotFoundPage)),
    );

    expect(html).toContain("404 — Page not found");
    expect(html).toContain("This key didn’t open a page.");
    expect(html).toContain("/404-broken-wire.svg");
    expect(html).toContain("/missing-route");
    expect(html).toContain("Back to home");
    expect(html).toContain("Start practicing");
  });
});
