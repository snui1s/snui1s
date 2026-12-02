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

test("short viewports keep the street visible (review: min-height 620px clipped it)", () => {
  expect(rule(".stage")).not.toContain("min-height");
});
