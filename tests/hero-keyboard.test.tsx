import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { HeroKeyboardStage } from "@/components/HeroKeyboardStage";
import { HomePage } from "@/pages/HomePage";

describe("HomePage and interactive 3D HeroKeyboardStage", () => {
  it("renders the 3D mechanical keyboard deck with sculpted keys and telemetry", () => {
    const html = renderToStaticMarkup(createElement(HeroKeyboardStage));

    expect(html).toContain("Keystroke Preview");
    expect(html).toContain("WPM");
    expect(html).toContain("ACC");
    expect(html).toContain("Space");
    expect(html).toContain(">F<");
    expect(html).toContain(">J<");
    expect(html).toContain("perspective-keyboard");
  });

  it("renders HomePage with restored background photo, 3D deck, and animated showcases without lime slop tokens", () => {
    const html = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(HomePage)));

    expect(html).toContain("Build steady speed.");
    expect(html).toContain("Start Typing Test");
    expect(html).toContain("Browse Lessons");
    expect(html).toContain("Five Playable Arcade Modes");
    expect(html).toContain("photo-1516321318423-f06f85e504b3");
    expect(html).not.toContain("#D8FF3E");
    expect(html).not.toContain("SYSTEM ARCHITECTURE");
    expect(html).not.toContain("PROPRIETARY ENGINE");
  });
});
