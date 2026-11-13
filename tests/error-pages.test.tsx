import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import NotFound, { metadata as notFoundMetadata } from "@/app/not-found";
import ErrorPage from "@/app/error";
import GlobalError from "@/app/global-error";

describe("public error pages", () => {
  it("renders a useful, noindex 404 with safe navigation", () => {
    const html = renderToStaticMarkup(createElement(NotFound));

    expect(notFoundMetadata.robots).toEqual({ index: false, follow: false });
    expect(html).toContain("This key didn’t open a page.");
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/practice"');
  });

  it("does not render runtime error details to visitors", () => {
    const secretMarker = "INTERNAL_ERROR_DETAIL_MUST_NOT_RENDER";
    const error = Object.assign(new Error(secretMarker), { digest: "private-error-digest" });
    const html = renderToStaticMarkup(createElement(ErrorPage, { error, retry: vi.fn() }));

    expect(html).toContain("We hit a temporary problem.");
    expect(html).not.toContain(secretMarker);
    expect(html).not.toContain(error.digest);
    expect(html).not.toContain("stack");
  });

  it("keeps root-layout errors generic as well", () => {
    const secretMarker = "ROOT_LAYOUT_ERROR_DETAIL_MUST_NOT_RENDER";
    const error = Object.assign(new Error(secretMarker), { digest: "private-global-digest" });
    const html = renderToStaticMarkup(createElement(GlobalError, { error, retry: vi.fn() }));

    expect(html).toContain("Think to Type is having trouble.");
    expect(html).not.toContain(secretMarker);
    expect(html).not.toContain(error.digest);
    expect(html).not.toContain("stack");
    expect(html).toContain("<html");
    expect(html).toContain("<body");
  });
});
