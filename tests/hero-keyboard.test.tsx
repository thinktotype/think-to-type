import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { HeroKeyboardStage } from "@/components/HeroKeyboardStage";
import { HomePage } from "@/pages/HomePage";

describe("HomePage and interactive HeroKeyboardStage", () => {
  it("renders the animated keyboard deck with sculpted keys and telemetry", () => {
    const html = renderToStaticMarkup(createElement(HeroKeyboardStage));

    expect(html).toContain("Keystroke Preview");
    expect(html).toContain("WPM");
    expect(html).toContain("ACC");
    expect(html).toContain("Space");
    expect(html).toContain(">F<");
    expect(html).toContain(">J<");
  });

  it("renders HomePage without stock Unsplash hero backdrops or neon-lime slop tokens", () => {
    const html = renderToStaticMarkup(createElement(MemoryRouter, null, createElement(HomePage)));

    expect(html).toContain("Build steady speed.");
    expect(html).toContain("Start Typing Test");
    expect(html).toContain("Browse Lessons");
    expect(html).not.toContain("images.unsplash.com");
    expect(html).not.toContain("#D8FF3E");
    expect(html).not.toContain("SYSTEM ARCHITECTURE");
    expect(html).not.toContain("PROPRIETARY ENGINE");
  });
});
