import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const css = readFileSync("app/globals.css", "utf8");
/** Body of the first top-level rule whose selector list is exactly `selector`. */
const rule = (selector: string) => {
  const m = css.match(new RegExp(`(^|\\n)${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*\\{([^}]*)\\}`));
  return m ? m[2] : null;
};

test("taped paper sheets in rooms don't animate (review: .paper collided with the paper-plane sprite)", () => {
  expect(rule(".paper")).not.toBeNull();
  expect(rule(".paper")).not.toContain("animation");
});

test("the door zoom scales an inner wrapper, never the scroll content (review: stage-dive grew .world's scroll area)", () => {
  expect(css).not.toMatch(/\.stage\.stage-dive\s*\{/);
  expect(css).toMatch(/\.zoom\.stage-dive\s*\{[^}]*scale\(3\.6\)/);
});

test("lines boil slowly: each frame shows for 500ms", () => {
  expect(css).toMatch(/\.boil\.boiling img \{\s*animation: boil 1500ms/);
  expect(css).toMatch(/nth-child\(2\) \{\s*animation-delay: -1000ms/);
  expect(css).toMatch(/nth-child\(3\) \{\s*animation-delay: -500ms/);
});

test("each letter on a sign boils on its own (3 steps, same 1500ms)", () => {
  expect(css).not.toMatch(/\.label \{[^}]*animation:/);
  expect(css).toMatch(/\.label \.ch \{[^}]*display: inline-block[^}]*animation: letter-boil-a 1500ms/);
  for (const k of ["a", "b", "c"]) expect(css).toMatch(new RegExp(`@keyframes letter-boil-${k}`));
});

test("hung paintings sway on their strings", () => {
  expect(css).toMatch(/\.hung \{[^}]*animation: sway/);
  expect(css).toMatch(/@keyframes sway/);
});

test("books, shelves, plaques and the sign jiggle like the drawing (stepped, subtle)", () => {
  expect(css).toMatch(/@keyframes jiggle \{/);
  expect(css).toMatch(/\.book,\s*\.decor,\s*\.plaque,\s*\.scene-hint,\s*\.spine-title \{\s*animation: jiggle 1500ms/);
  expect(css).toMatch(/\.scene-shelf,\s*\.scene-sign \{\s*animation: jiggle-soft 1500ms/);
  // hover lifts a book with `translate`, so `transform` stays free for the jiggle
  expect(css).toMatch(/\.book:hover,\s*\.book:focus-visible \{\s*translate: 0 -0\.5cqw;/);
});

test("short viewports keep the street visible (review: min-height 620px clipped it)", () => {
  expect(rule(".stage")).not.toContain("min-height");
});
