import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

// The bright coral (#ff4b3e) felt too loud; the site uses a softer coral (#e8705f) and its tints.
const FILES = ["app/globals.css", "app/data/rooms.ts", "app/work/page.tsx", "components/city/Sprites.tsx", "scripts/art/pen.ts", "scripts/art/city.ts", "scripts/art/room.ts"];
const LOUD = /ff4b3e|ff9a90|d6362b|c22e24|ff8a80|255,\s*75,\s*62/i;

test.each(FILES)("%s uses the soft coral", (f) => {
  expect(readFileSync(f, "utf8")).not.toMatch(LOUD);
});
test("the coral token is the soft one", () => {
  expect(readFileSync("app/globals.css", "utf8")).toContain("--coral: #e8705f;");
});
