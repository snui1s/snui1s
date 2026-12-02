import { expect, test } from "bun:test";
import type { RoomId } from "@/app/data/types";
import { roomForHash } from "@/lib/legacy-hash";

test.each<[string, RoomId | null]>([
  ["#projects", "work"],
  ["#experience", "experience"],
  ["#about-me", "about"],
  ["#contact", "contact"],
  ["#home", null],
  ["", null],
  ["#nope", null],
])("%s → %s", (h, r) => expect(roomForHash(h)).toBe(r));
