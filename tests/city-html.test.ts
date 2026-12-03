import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

// Reads the production build: run `bun run build` first.
const html = readFileSync(".next/server/app/index.html", "utf8");

test.each(["/work", "/experience", "/toolbox", "/about", "/contact"])("city links to %s without JS", (p) => {
  expect(html).toContain(`href="${p}"`);
});
test("frame 1 of the street is in the HTML", () => {
  expect(html).toMatch(/\/art\/city\/street\/work-1(@2x)?\.webp/);
});
test("no plane with a banner over the title", () => {
  expect(html).not.toContain("PAWEE · AI ENGINEER");
  expect(html).not.toContain("OPEN TO AI ROLES");
  expect(html).not.toMatch(/class="sprite plane"/);
});
test("one gear on the workshop, no shadow gear", () => {
  expect(html.match(/class="sprite gear"/g)?.length).toBe(1);
});
test("place bar is hand-drawn signs, no dots", () => {
  expect(html).toMatch(/class="place-bar signs"/);
  expect(html).not.toMatch(/class="place-bar[^"]*"[^>]*>\s*<a[^>]*><b/);
});
test("animated sprites are their own elements, not children of a big SVG (review: per-frame repaints)", () => {
  const animated = new Set(["plane", "birds", "walk", "bob", "bob-slow", "bob-fast", "gear", "smoke", "wave", "blink", "paper-plane", "drift", "drift-slow"]);
  const offenders: string[] = [];
  for (const m of html.matchAll(/<(\w+)[^>]*\bclass="([^"]*)"/g)) {
    const [, tagName, cls] = m;
    if (cls.split(/\s+/).some((c) => animated.has(c)) && !["svg", "div", "span"].includes(tagName)) offenders.push(`<${tagName} class="${cls}">`);
  }
  expect(offenders).toEqual([]);
});
test("the zoom wrapper sits inside the stage", () => {
  expect(html).toMatch(/class="stage"[^>]*>\s*<div class="zoom"/);
});
test("sign labels are split into letters with their own boil timing", () => {
  expect(html).toMatch(/<span class="ch[^"]*"[^>]*>E<\/span>/);
  expect(html.match(/class="ch[^"]*"/g)!.length).toBeGreaterThan(30);
});
test("title and role line, no hint pill", () => {
  expect(html).toContain("Pawee Indulakshana");
  expect(html).toContain("AI Solution · Web Dev · Automation · Bangkok");
  expect(html).not.toContain("Tap a building to walk in");
});
