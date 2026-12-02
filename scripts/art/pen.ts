/**
 * The drawing kit, ported from the approved mock (docs/superpowers/specs/assets/2026-12-02-city-mock.html).
 * Two random sources, never mixed:
 *  - layout randomness (corner jitter, window variants, heights) from createRng(layoutSeed)
 *  - edge wobble from createNoise2D(boilSeed), baked into coordinates (no SVG filter)
 * So every boil frame has the same shapes, only the edges move.
 * Every transform is resolved to scene coordinates; the output has no transform attributes.
 */
import { createNoise2D } from "./noise";
import { createRng } from "./rng";
import { ellipsePts, parseTransform, quad, rect, subdivide, wobble, type Box, type Pt } from "./geom";
import { tag } from "./svg";

export interface Palette { top: string; front: string; side: string; left: string }
export interface Faces { front: string; top: string; side: string; left: string; right: string }
export interface PenOptions { layoutSeed: number; boilSeed: number; wobbleAmp?: number; wobbleFreq?: number }
type Attrs = Record<string, string | number>;

export const V = { x: 0.62, y: -0.42 };
export const INK = "#2b0f6e";
export const CREAM_FILL = "#fff6ea";
export const LIL: Palette = { top: "#f7f2ff", front: "#e6dbff", side: "#c9b4fb", left: "#ad92f1" };
export const BACKSIDE: Palette = { top: "#e9dfff", front: "#b9a2f6", side: "#a088ee", left: "#8d70e2" };
export const CORAL: Palette = { top: "#ff9a90", front: "#ff4b3e", side: "#d6362b", left: "#c22e24" };
export const CREAM: Palette = { top: "#ffffff", front: "#fff6ea", side: "#e8dccb", left: "#e0d2bf" };
export const FAR: Palette = { top: "#b8a0f4", front: "#9a7de6", side: "#8a6cdd", left: "#7f60d6" };

export interface Pen {
  out(): string;
  lit(): string;
  bounds(): Box;
  reset(): void;
  raw(svg: string): void;
  group(attrs: Attrs, draw: () => void): void;
  poly(points: Pt[], fill: string, extra?: Attrs, jit?: number): Pt[];
  ink(points: Pt[], width?: number, opacity?: number, tf?: string): void;
  hatch(points: Pt[], tf?: string): void;
  stroke(points: Pt[], color: string, width: number, opts?: { closed?: boolean; opacity?: number; cap?: "round" | "butt"; tf?: string }): void;
  ellipse(cx: number, cy: number, rx: number, ry: number, fill: string, extra?: Attrs): void;
  box(x: number, y: number, w: number, h: number, d: number, c: Palette, dir?: 1 | -1, both?: boolean, inked?: boolean): Faces;
  windows(tf: string, cols: number, rows: number, x0: number, y0: number, ww: number, wh: number, gx: number, gy: number, lit?: number): void;
  gable(x: number, y: number, w: number, rh: number, d: number, c: Palette): string;
  saw(x: number, y: number, w: number, rh: number, d: number, c: Palette): void;
  cyl(cx: number, by: number, r: number, h: number, c: Omit<Palette, "left">): void;
  shadow(x: number, y: number, h: number, d: number): void;
  tree(x: number, y: number, s?: number): void;
  person(x: number, y: number, s?: number, shirt?: string): void;
  cat(x: number, y: number): void;
  bunting(a: Pt, b: Pt, sag: number, n: number): void;
  island(x: number, y: number, w: number): void;
  signBox(x: number, y: number, w: number, h: number): void;
}

const fmt = (pts: Pt[]) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

export function createPen(o: PenOptions): Pen {
  const rnd = createRng(o.layoutSeed);
  const noise = createNoise2D(o.boilSeed);
  const amp = o.wobbleAmp ?? 2.5;
  const freq = o.wobbleFreq ?? 0.032;
  let outParts: string[] = [];
  let litParts: string[] = [];
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

  const J = (v: number, a = 1.3) => v + (rnd() * 2 - 1) * a;
  const track = (pts: Pt[], pad = 1.5) => {
    for (const [x, y] of pts) {
      if (x - pad < minX) minX = x - pad;
      if (y - pad < minY) minY = y - pad;
      if (x + pad > maxX) maxX = x + pad;
      if (y + pad > maxY) maxY = y + pad;
    }
  };
  /** jitter in local coords → to scene → subdivide → wobble */
  const prep = (points: Pt[], tf: string | undefined, jit: number, closed = true): Pt[] => {
    const m = parseTransform(tf);
    const local = points.map((p) => m([J(p[0], jit), J(p[1], jit)]));
    return wobble(subdivide(local, 8, closed), noise, amp, freq);
  };

  const pen: Pen = {
    out: () => outParts.join(""),
    lit: () => litParts.join(""),
    bounds: () => ({ x: minX, y: minY, w: maxX - minX, h: maxY - minY }),
    reset() {
      outParts = [];
      litParts = [];
      minX = minY = Infinity;
      maxX = maxY = -Infinity;
    },
    raw: (svg) => void outParts.push(svg),
    group(attrs, draw) {
      outParts.push(tag("g", attrs, "").replace("</g>", ""));
      draw();
      outParts.push("</g>");
    },

    poly(points, fill, extra = {}, jit = 1.3) {
      const { transform, ...rest } = extra;
      const pts = prep(points, transform as string | undefined, jit);
      track(pts);
      outParts.push(tag("polygon", { points: fmt(pts), fill, ...rest }));
      return pts;
    },
    ink(points, width = 1.7, opacity = 0.55, tf) {
      const pts = prep(points.map((p) => [p[0] + 1.2, p[1] + 0.8] as Pt), tf, 1.6);
      track(pts, width);
      outParts.push(tag("polygon", { points: fmt(pts), fill: "none", stroke: INK, "stroke-width": width, "stroke-linejoin": "round", opacity }));
    },
    hatch(points, tf) {
      pen.poly(points, "url(#hatch)", tf ? { transform: tf } : {}, 0);
    },
    stroke(points, color, width, opts = {}) {
      const pts = prep(points, opts.tf, 0.4, !!opts.closed);
      track(pts, width);
      outParts.push(
        tag(opts.closed ? "polygon" : "polyline", {
          points: fmt(pts),
          fill: "none",
          stroke: color,
          "stroke-width": width,
          "stroke-linecap": opts.cap ?? "round",
          "stroke-linejoin": "round",
          ...(opts.opacity !== undefined ? { opacity: opts.opacity } : {}),
        }),
      );
    },
    ellipse(cx, cy, rx, ry, fill, extra = {}) {
      pen.poly(ellipsePts(cx, cy, rx, ry), fill, extra, 0.6);
    },

    box(x, y, w, h, d, c, dir = 1, both = false, inked = true) {
      const vx = V.x * d, vy = V.y * d;
      const FL: Pt = [x, y], FR: Pt = [x + w, y], TL: Pt = [x, y - h], TR: Pt = [x + w, y - h];
      const sh = (p: Pt, sx: number): Pt => [p[0] + sx, p[1] + vy];
      const sideR = `matrix(${V.x} ${V.y} 0 1 ${x + w} ${y - h})`;
      const sideL = `matrix(${-V.x} ${V.y} 0 1 ${x} ${y - h})`;
      const faces: [Pt[], string, boolean][] = [];
      if (both) {
        faces.push([[FL, sh(FL, -vx), sh(TL, -vx), TL], c.left, true]);
        faces.push([[FR, sh(FR, vx), sh(TR, vx), TR], c.side, true]);
        faces.push([[TL, TR, sh(TR, vx), sh(TL, -vx)], c.top, false]);
      } else {
        const B = dir > 0 ? FR : FL, T = dir > 0 ? TR : TL, s = vx * dir;
        faces.push([[B, sh(B, s), sh(T, s), T], dir > 0 ? c.side : c.left, true]);
        faces.push([[TL, TR, sh(TR, s), sh(TL, s)], c.top, false]);
      }
      faces.push([[TL, TR, FR, FL], c.front, false]);
      for (const [a, fill, isSide] of faces) {
        pen.poly(a, fill);
        if (isSide && d > 12) pen.hatch(a);
        if (inked) pen.ink(a, d > 12 ? 1.7 : 1.2);
      }
      return {
        front: `translate(${x} ${y - h})`,
        top: `matrix(1 0 ${V.x * dir} ${V.y} ${x} ${y - h})`,
        side: dir > 0 ? sideR : sideL,
        left: sideL,
        right: sideR,
      };
    },

    windows(tf, cols, rows, x0, y0, ww, wh, gx, gy, lit = 0.4) {
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const x = J(x0 + c * gx, 1.6), y = J(y0 + r * gy, 1.6), w = J(ww, 2), h = J(wh, 2);
          const on = rnd() < lit, v = rnd();
          const pts = pen.poly(rect(x, y, w, h), on ? CREAM_FILL : "#7a58d6", { transform: tf }, 1);
          if (!on) litParts.push(tag("polygon", { points: fmt(pts), fill: CREAM_FILL }));
          if (on && v < 0.3) pen.poly(rect(x, y, w * 0.42, h), "#ff4b3e", { transform: tf }, 0.8);
          else if (on && v < 0.5 && w > 16) {
            pen.ellipse(x + w * 0.55, y + h * 0.5, Math.min(w, h) * 0.14, Math.min(w, h) * 0.14, INK, { transform: tf });
            pen.poly(quad([x + w * 0.3, y + h], [x + w * 0.55, y + h * 0.58], [x + w * 0.8, y + h], 6), INK, { transform: tf }, 0.3);
          } else if (!on && v < 0.3) {
            pen.ellipse(x + w * 0.35, y + h - 4, 4, 4, "#3d1f8a", { transform: tf });
            pen.ellipse(x + w * 0.6, y + h - 6, 5, 5, "#55339f", { transform: tf });
          }
          pen.ink(rect(x, y, w, h), 1.1, 0.45, tf);
        }
    },

    gable(x, y, w, rh, d, c) {
      const vx = V.x * d, vy = V.y * d;
      const A: Pt = [x, y], P: Pt = [x + w / 2, y - rh], B: Pt = [x + w, y];
      const o = (p: Pt): Pt => [p[0] + vx, p[1] + vy];
      pen.poly([A, P, o(P), o(A)], c.top);
      pen.ink([A, P, o(P), o(A)]);
      pen.poly([P, B, o(B), o(P)], c.side);
      pen.hatch([P, B, o(B), o(P)]);
      pen.ink([P, B, o(B), o(P)]);
      pen.poly([A, P, B], c.front);
      pen.ink([A, P, B]);
      const len = Math.hypot(B[0] - P[0], B[1] - P[1]);
      return `matrix(${(B[0] - P[0]) / len} ${(B[1] - P[1]) / len} ${V.x} ${V.y} ${P[0]} ${P[1]})`;
    },

    saw(x, y, w, rh, d, c) {
      const vx = V.x * d, vy = V.y * d;
      const A: Pt = [x, y], T: Pt = [x, y - rh], B: Pt = [x + w, y];
      const o = (p: Pt): Pt => [p[0] + vx, p[1] + vy];
      pen.poly([T, B, o(B), o(T)], c.top);
      pen.ink([T, B, o(B), o(T)]);
      const len = Math.hypot(w, rh);
      pen.poly(rect(8, 14, len - 16, d - 28), "#8b5fe8", { opacity: 0.4, transform: `matrix(${w / len} ${rh / len} ${V.x} ${V.y} ${T[0]} ${T[1]})` }, 1);
      pen.poly([A, T, B], c.front);
      pen.ink([A, T, B]);
    },

    cyl(cx, by, r, h, c) {
      pen.ellipse(cx, by, r, r * 0.38, c.side);
      pen.poly(rect(cx - r, by - h, r * 2, h), c.front, {}, 1);
      pen.poly(rect(cx + r * 0.25, by - h, r * 0.75, h), "url(#hatch)", {}, 0.6);
      pen.ellipse(cx, by - h, r, r * 0.38, c.top);
      pen.stroke(ellipsePts(cx, by - h, r, r * 0.38), INK, 1.2, { closed: true, opacity: 0.5 });
    },

    shadow(x, y, h, d) {
      const L = Math.min(h * 0.32, 110);
      const a: Pt[] = [[x, y], [x - L, y + 6], [x - L + V.x * d, y + 6 + V.y * d], [x + V.x * d, y + V.y * d]];
      pen.group({ opacity: 0.32 }, () => {
        pen.poly(a, "url(#hatch)");
        pen.poly(a, "#13081f", { opacity: 0.18 });
      });
    },

    tree(x, y, s = 1) {
      pen.ellipse(x - 8 * s, y + 2, 26 * s, 6 * s, "#13081f", { opacity: 0.18 });
      pen.poly([...quad([x - 3 * s, y], [x - 1 * s, y - 18 * s], [x - 4 * s, y - 34 * s], 4), ...quad([x + 4 * s, y - 34 * s], [x + 1 * s, y - 18 * s], [x + 5 * s, y], 4)], "#3d1f8a", {}, 0.4);
      const n = 14, cy = y - 48 * s;
      const blob: Pt[] = Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2, r = 28 * s * (0.85 + rnd() * 0.3);
        return [x + r * Math.cos(a), cy + r * 0.82 * Math.sin(a)];
      });
      pen.poly(blob, "#5b31c4", {}, 0.8);
      pen.ink(blob, 1.4, 0.5);
      pen.stroke(quad([x + 2 * s, y - 66 * s], [x + 14 * s, y - 68 * s], [x + 18 * s, y - 54 * s], 6), "#9b78ee", 4 * s);
    },

    person(x, y, s = 1, shirt = "#ff4b3e") {
      pen.ellipse(x, y - 19 * s, 3.6 * s, 3.6 * s, INK);
      pen.poly([...quad([x - 4.5 * s, y - 8 * s], [x - 4.5 * s, y - 15 * s], [x, y - 15 * s], 4), ...quad([x, y - 15 * s], [x + 4.5 * s, y - 15 * s], [x + 4.5 * s, y - 8 * s], 4).slice(1)], shirt, {}, 0.3);
      pen.stroke([[x - 2.5 * s, y - 8 * s], [x - 3.5 * s, y]], INK, 2 * s);
      pen.stroke([[x + 2.5 * s, y - 8 * s], [x + 4 * s, y]], INK, 2 * s);
    },

    cat(x, y) {
      const body: Pt[] = [
        ...quad([x, y], [x - 2, y - 12], [x + 8, y - 13], 4),
        [x + 10, y - 18], [x + 13, y - 14], [x + 16, y - 18], [x + 17, y - 12],
        ...quad([x + 17, y - 12], [x + 21, y - 6], [x + 15, y], 4).slice(1),
      ];
      pen.poly(body, INK, {}, 0.3);
      pen.stroke(quad([x + 1, y - 2], [x - 13, y - 4], [x - 11, y - 16], 6), INK, 2.5);
    },

    bunting(a, b, sag, n) {
      const mid: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag];
      pen.stroke(quad(a, mid, b, 16), INK, 1.4, { opacity: 0.7 });
      for (let i = 1; i < n; i++) {
        const t = i / n;
        const x = (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * mid[0] + t * t * b[0];
        const y = (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * mid[1] + t * t * b[1];
        pen.poly([[x - 5, y], [x + 5, y], [x, y + 11]], i % 2 ? "#ff4b3e" : CREAM_FILL, {}, 0.8);
      }
    },

    island(x, y, w) {
      pen.box(x, y, w, 20, 50, { top: "#d9c9ff", front: "#6a43cf", side: "#55339f", left: "#55339f" }, 1);
      const under: Pt[] = [[x, y]];
      const n = Math.max(3, Math.round(w / 20));
      for (let i = 1; i < n; i++) under.push([x + (w * i) / n, y + 12 + rnd() * (w * 0.38)]);
      under.push([x + w, y], [x + w + V.x * 50, y + V.y * 50]);
      pen.poly(under, "#4a2a9e");
      pen.hatch(under);
      pen.ink(under);
    },

    signBox(x, y, w, h) {
      pen.box(x, y, w, h, 7, CORAL, 1);
    },
  };
  return pen;
}
