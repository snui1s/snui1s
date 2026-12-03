import { expect, test } from "bun:test";
import { buildCity } from "@/scripts/art/city";
import { buildRoom } from "@/scripts/art/room";
import type { Box } from "@/scripts/art/geom";
import { ROOMS, ROOM_ORDER } from "@/app/data/rooms";

const city = buildCity(1);
const inside = (p: { x: number; y: number }, b: Box) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;

test("one building per room", () => {
  expect(Object.keys(city.buildings).sort()).toEqual([...ROOM_ORDER].sort());
});

test("doors sit inside their building and hit area", () => {
  for (const b of Object.values(city.buildings)) {
    expect(inside(b.door, b.art.box)).toBe(true);
    expect(inside(b.door, b.hit)).toBe(true);
  }
});

test("hit areas don't overlap", () => {
  const hs = ROOM_ORDER.map((id) => city.buildings[id].hit);
  for (let i = 0; i < hs.length - 1; i++) expect(hs[i].x + hs[i].w).toBeLessThanOrEqual(hs[i + 1].x);
});

test("pieces are cropped, not full-scene canvases", () => {
  for (const pieces of Object.values(city.layers))
    for (const p of pieces) if (!["sky", "street", "mountains"].includes(p.name)) expect(p.box.w * p.box.h).toBeLessThan(1600 * 900 * 0.5);
});

test("signs are labels, not baked text", () => {
  expect(city.buildings.work.labels.map((l) => l.text)).toContain("WORK");
  expect(city.buildings.experience.labels.map((l) => l.text)).toEqual(expect.arrayContaining(["EXPERIENCE", "NOW · AIT"]));
  for (const b of Object.values(city.buildings)) expect(b.art.svg).not.toContain("<text");
});

test("animated pieces are separate", () => {
  expect(city.layers.islands.every((p) => p.anim)).toBe(true);
  expect(city.layers.mountains.filter((p) => p.anim?.startsWith("drift")).length).toBe(2);
});

test("composition is deterministic per seed", () => {
  expect(JSON.stringify(buildCity(1))).toBe(JSON.stringify(city));
});

test("the Work room's back wall is clear for the paintings (no window, no clock)", () => {
  expect(buildRoom("work", 1).svg).not.toContain("#6a2fd1");
  expect(buildRoom("about", 1).svg).toContain("#6a2fd1");
});

test("rooms render for every id with their wall colour", () => {
  for (const id of ROOM_ORDER) expect(buildRoom(id, 1).svg).toContain(ROOMS[id].wall);
});
