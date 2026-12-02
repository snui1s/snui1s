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
test("banner follows openToWork=false", () => {
  expect(html).toContain("PAWEE · AI ENGINEER");
  expect(html).not.toContain("OPEN TO AI ROLES");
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
test("title and hint", () => {
  expect(html).toContain("Pawee Indulakshana");
  expect(html).toContain("Tap a building to walk in");
});
