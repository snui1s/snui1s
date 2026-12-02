import { expect, test } from "bun:test";
import { roomForHash } from "@/lib/legacy-hash";

test.each([
  ["#projects", "work"],
  ["#experience", "experience"],
  ["#about-me", "about"],
  ["#contact", "contact"],
  ["#home", null],
  ["", null],
  ["#nope", null],
])("%s → %s", (h, r) => expect(roomForHash(h)).toBe(r));
