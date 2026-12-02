import { expect, test } from "bun:test";
import { approach, createWalkGuard, doorOrigin, layerOffset, motionPlan, once, rememberRoom, takeRememberedRoom } from "@/lib/motion";

test("front layer moves most, sky not at all", () => {
  const still = layerOffset(0, { x: 1, y: 1 }, 0);
  expect(still.x).toBeCloseTo(0);
  expect(still.y).toBeCloseTo(0);
  expect(layerOffset(1.3, { x: 1, y: 0 }, 0).x).toBeCloseTo(-44.2);
  expect(layerOffset(0.7, { x: 0, y: 1 }, 0).y).toBeCloseTo(-11.2);
});

test("far layers lag horizontal panning", () => {
  expect(layerOffset(0.25, { x: 0, y: 0 }, 100).x).toBeCloseTo(37.5);
  expect(layerOffset(1.3, { x: 0, y: 0 }, 100).x).toBeCloseTo(-15);
});

test("approach eases 6% per frame", () => {
  expect(approach(0, 1)).toBeCloseTo(0.06);
});

test("motion plan", () => {
  expect(motionPlan(true, false)).toEqual({ parallax: "off", boil: false, dive: false });
  expect(motionPlan(false, true)).toEqual({ parallax: "drift", boil: true, dive: true });
  expect(motionPlan(false, false)).toEqual({ parallax: "pointer", boil: true, dive: true });
});

test("walk guard lets one walk through", () => {
  const g = createWalkGuard();
  expect(g()).toBe(true);
  expect(g()).toBe(false);
});

test("door origin under cover/bottom fit", () => {
  // stage 1440×860: scale = max(1440/1600, 860/900) = 0.9556; scene width 1528.9, offsetX = -44.4; anchored bottom → offsetY = 0
  expect(doorOrigin({ x: 800, y: 450 }, { width: 1600, height: 900 }, { width: 1440, height: 860 })).toBe("720.0px 430.0px");
});

test("door origin follows the street layer's parallax offset (review: zoom missed the door)", () => {
  expect(doorOrigin({ x: 800, y: 450 }, { width: 1600, height: 900 }, { width: 1440, height: 860 }, { x: 76, y: -10 })).toBe("796.0px 420.0px");
});

test("once() runs its function a single time and replays the result (review: StrictMode lost the return zoom)", () => {
  let calls = 0;
  const take = once(() => (++calls, "about"));
  expect(take()).toBe("about");
  expect(take()).toBe("about");
  expect(calls).toBe(1);
});

test("room memory round-trips and clears", () => {
  const m = new Map<string, string>();
  const s = { setItem: (k: string, v: string) => void m.set(k, v), getItem: (k: string) => m.get(k) ?? null, removeItem: (k: string) => void m.delete(k) };
  rememberRoom("about", s);
  expect(takeRememberedRoom(s)).toBe("about");
  expect(takeRememberedRoom(s)).toBeNull();
});

test("blocked storage never throws", () => {
  const bad = { setItem() { throw new Error("blocked"); }, getItem(): string | null { throw new Error("blocked"); }, removeItem() { throw new Error("blocked"); } };
  expect(() => rememberRoom("work", bad)).not.toThrow();
  expect(takeRememberedRoom(bad)).toBeNull();
});

test("garbage in storage is ignored", () => {
  const s = { getItem: () => "kitchen", removeItem() {} };
  expect(takeRememberedRoom(s)).toBeNull();
});
