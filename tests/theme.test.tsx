import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ThemeToggle } from "@/components/ThemeToggle";
import { readStoredTheme, resolveTheme } from "@/lib/theme";

describe("three-mode theme system (light, dark charcoal, system)", () => {
  it("resolves explicit dark and light preferences regardless of OS color scheme", () => {
    expect(resolveTheme("dark", false)).toBe("dark");
    expect(resolveTheme("dark", true)).toBe("dark");
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("light", false)).toBe("light");
  });

  it("follows OS preference when set to system and defaults safely under SSR/node", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(readStoredTheme()).toBe("system");
  });

  it("renders Light, Dark, and System controls in both compact and full variants", () => {
    const compact = renderToStaticMarkup(createElement(ThemeToggle, { variant: "compact" }));
    expect(compact).toContain('aria-label="Theme mode"');
    expect(compact).toContain('aria-label="Light mode"');
    expect(compact).toContain('aria-label="Dark mode"');
    expect(compact).toContain('aria-label="System mode"');

    const full = renderToStaticMarkup(createElement(ThemeToggle, { variant: "full" }));
    expect(full).toContain(">Light<");
    expect(full).toContain(">Dark<");
    expect(full).toContain(">System<");
  });

  it("defines charcoal black dark-mode background tokens and loads FOUC guard script", () => {
    const css = fs.readFileSync("src/index.css", "utf8");
    expect(css).toContain("@custom-variant dark");
    expect(css).toContain("--page-bg: #F6EDD6");
    expect(css).toContain("html.dark");
    expect(css).toContain("--page-bg: #141519");

    const html = fs.readFileSync("index.html", "utf8");
    expect(html).toContain('/theme-init.js');
    expect(fs.existsSync("public/theme-init.js")).toBe(true);
  });
});
