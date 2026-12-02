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
test("title and hint", () => {
  expect(html).toContain("Pawee Indulakshana");
  expect(html).toContain("Tap a building to walk in");
});
