import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { HeroKeyboardStage } from "@/components/HeroKeyboardStage";
import { HomePage } from "@/pages/HomePage";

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
});
