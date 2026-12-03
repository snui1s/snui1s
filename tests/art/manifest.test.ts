import { expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { ART } from "@/app/data/art-manifest";

const all = () => [...ART.layers.flatMap((l) => l.images), ...Object.values(ART.buildings).flatMap((b) => [b.art, b.lit, b.shadow])];

test("every referenced file exists", () => {
  for (const img of [...all(), ...Object.values(ART.rooms)]) for (const f of [...img.frames, ...img.frames2x]) expect(existsSync(`public${f}`)).toBe(true);
});
test("layers in depth order with spec depths", () => {
  expect(ART.layers.map((l) => [l.id, l.depth])).toEqual([["sky", 0], ["mountains", 0.08], ["far", 0.25], ["islands", 0.45], ["street", 0.7], ["front", 1.3]]);
});
test("first-load city budget ≤ 1.5MB", () => {
  expect(all().reduce((s, i) => s + i.bytes2x, 0)).toBeLessThanOrEqual(1.5 * 1024 * 1024);
});
test("lit images are not baked into the budget twice", () => {
  expect(Object.values(ART.buildings).every((b) => b.lit.frames[1] === b.lit.frames[0])).toBe(true);
});
test("three generic gallery paintings, each with boil frames on disk", () => {
  expect(ART.paintings).toHaveLength(3);
  for (const p of ART.paintings) for (const f of [...p.frames, ...p.frames2x]) expect(existsSync(`public${f}`)).toBe(true);
});
test("social preview image exists", () => {
  expect(existsSync("public/art/og.png")).toBe(true);
});
