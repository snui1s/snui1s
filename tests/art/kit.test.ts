import { expect, test } from "bun:test";
import { createRng } from "@/scripts/art/rng";
import { createNoise2D } from "@/scripts/art/noise";
import { subdivide, wobble, type Pt } from "@/scripts/art/geom";
import { createPen, LIL } from "@/scripts/art/pen";

test("rng is deterministic", () => {
  const a = createRng(7), b = createRng(7);
  expect([a(), a(), a()]).toEqual([b(), b(), b()]);
});

test("noise stays in [-1,1] and is smooth", () => {
  const n = createNoise2D(3);
  for (let i = 0; i < 500; i++) {
    const v = n(i * 3.7, i * 1.3);
    expect(v).toBeGreaterThanOrEqual(-1);
    expect(v).toBeLessThanOrEqual(1);
  }
  expect(Math.abs(n(10, 10) - n(10.01, 10))).toBeLessThan(0.05);
});

test("subdivide caps segment length and keeps corners", () => {
  const sq: Pt[] = [[0, 0], [100, 0], [100, 100], [0, 100]];
  const out = subdivide(sq, 10, true);
  for (let i = 0; i < out.length; i++) {
    const [a, b] = [out[i], out[(i + 1) % out.length]];
    expect(Math.hypot(b[0] - a[0], b[1] - a[1])).toBeLessThanOrEqual(10.0001);
  }
  for (const c of sq) expect(out).toContainEqual(c);
});

test("wobble moves points by at most amp", () => {
  const pts: Pt[] = [[0, 0], [50, 0], [50, 50]];
  const w = wobble(pts, createNoise2D(1), 3, 0.03);
  w.forEach((p, i) => expect(Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])).toBeLessThanOrEqual(3 * Math.SQRT2 + 1e-9));
});

test("boil frames share layout, differ in coordinates", () => {
  const draw = (boil: number) => {
    const pen = createPen({ layoutSeed: 23, boilSeed: boil });
    pen.box(10, 200, 100, 120, 60, LIL);
    pen.windows("translate(10 80)", 3, 3, 10, 10, 20, 20, 30, 30);
    return pen.out();
  };
  const a = draw(1), b = draw(2);
  expect(a).not.toBe(b);
  const count = (s: string) => (s.match(/<polygon/g) ?? []).length;
  expect(count(a)).toBe(count(b));
  expect(draw(1)).toBe(a);
});

test("dark windows are mirrored into lit()", () => {
  const pen = createPen({ layoutSeed: 23, boilSeed: 1 });
  pen.windows("translate(0 0)", 4, 4, 0, 0, 20, 20, 30, 30, 0);
  expect(pen.lit()).toContain("#fff6ea");
  expect((pen.lit().match(/<polygon/g) ?? []).length).toBe(16);
});

test("bounds cover everything drawn", () => {
  const pen = createPen({ layoutSeed: 1, boilSeed: 1 });
  pen.box(100, 500, 80, 60, 40, LIL);
  const b = pen.bounds(), tol = 4; // wobble can move an edge by up to ~3.5px
  expect(b.x).toBeLessThanOrEqual(100 + tol);
  expect(b.y + b.h).toBeGreaterThanOrEqual(500 - tol);
  expect(b.y).toBeLessThanOrEqual(440 - 40 * 0.42 + tol);
});
