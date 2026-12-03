/**
 * The city, ported coordinate-for-coordinate from the approved mock
 * (docs/superpowers/specs/assets/2026-12-02-city-mock.html, "drawing kit" script).
 * Moving details (plane, birds, smoke, gear, walkers, waving arm, antenna light,
 * paper plane, floating cubes) are live sprites in the page, not drawn here.
 */
import type { RoomId } from "@/app/data/types";
import { rect, quad, type Box, type Pt } from "./geom";
import { BACKSIDE, CORAL, CREAM, FAR, INK, LIL, V, createPen, type Pen } from "./pen";
import { createRng } from "./rng";
import { svgDoc } from "./svg";

export type LayerId = "sky" | "mountains" | "far" | "islands" | "street" | "front";
export type Anim = "drift" | "drift-slow" | "bob" | "bob-slow" | "bob-fast";
export interface Piece { name: string; svg: string; box: Box; anim?: Anim }
export interface Label { text: string; x: number; y: number; size: number; rotate: number; spacing: number; vertical?: boolean; color: string; font?: "display" | "sans" }
export interface BuildingPiece { art: Piece; lit: Piece; shadow: Piece; hit: Box; door: { x: number; y: number }; labels: Label[] }
export interface CityArt { layers: Record<LayerId, Piece[]>; buildings: Record<RoomId, BuildingPiece> }

export const SCENE = { width: 1600, height: 900 } as const;
const BASE = 697;
const CREAM_TXT = "#fff6ea";
const BLUR_DEFS = `<filter id="blur6" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="6"/></filter>`;

type Rnd = () => number;
const seedOf = (name: string) => [...name].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 2147483646, 7) + 1;

export function padBox(b: Box, pad: number): Box {
  const x = Math.floor(b.x - pad), y = Math.floor(b.y - pad);
  return { x, y, w: Math.ceil(b.x + b.w + pad) - x, h: Math.ceil(b.y + b.h + pad) - y };
}

/** Draw one piece with its own pen; crop to what it drew unless a box is given. */
export function drawPiece(name: string, boil: number, draw: (pen: Pen, rnd: Rnd) => void, opts: { pad?: number; box?: Box; anim?: Anim; defs?: string } = {}): Piece & { pen: Pen } {
  const pen = createPen({ layoutSeed: seedOf(name), boilSeed: boil });
  draw(pen, createRng(seedOf(name + ":layout")));
  const box = opts.box ?? padBox(pen.bounds(), opts.pad ?? 12);
  return { name, svg: svgDoc(box, pen.out(), opts.defs), box, anim: opts.anim, pen };
}
const strip = ({ name, svg, box, anim }: Piece): Piece => (anim ? { name, svg, box, anim } : { name, svg, box });

/** Mock-style relative quad path ("q dcx dcy dx dy" segments) to absolute points. */
function qpath(start: Pt, segs: [number, number, number, number][]): Pt[] {
  const pts: Pt[] = [start];
  let cur = start;
  for (const [cx, cy, dx, dy] of segs) {
    const end: Pt = [cur[0] + dx, cur[1] + dy];
    pts.push(...quad(cur, [cur[0] + cx, cur[1] + cy], end, 5).slice(1));
    cur = end;
  }
  return pts;
}

function building(id: RoomId, boil: number, hit: Box, door: { x: number; y: number }, labels: Label[], shadow: (pen: Pen) => void, draw: (pen: Pen, rnd: Rnd) => void): BuildingPiece {
  const art = drawPiece(id, boil, draw);
  const sh = drawPiece(`${id}-shadow`, 1, shadow);
  return {
    art: strip(art),
    lit: { name: `${id}-lit`, svg: svgDoc(art.box, art.pen.lit()), box: art.box },
    shadow: strip(sh),
    hit,
    door,
    labels,
  };
}

const lbl = (text: string, x: number, y: number, size: number, extra: Partial<Label> = {}): Label => ({ text, x, y, size, rotate: 0, spacing: 2, color: CREAM_TXT, font: "display", ...extra });

function buildBuildings(boil: number): Record<RoomId, BuildingPiece> {
  const AC = { top: "#d9ccff", front: "#8466dc", side: "#6a4cc9", left: "#6a4cc9" };

  const work = building(
    "work", boil, { x: 40, y: 250, w: 330, h: 460 }, { x: 215, y: 672 },
    [lbl("WORK", 330, 542, 22, { vertical: true, spacing: 0 })],
    (p) => p.shadow(128, BASE, 380, 60),
    (p) => {
      const f1 = p.box(140, BASE, 150, 80, 60, LIL, 1);
      p.windows(f1.front, 2, 1, 14, 16, 30, 26, 92, 0, 0.5);
      const door = [...qpath([200, 697], [[0, -36, 0, -36], [0, -15, 15, -15], [15, 0, 15, 15], [0, 36, 0, 36]])];
      p.poly(door, "#e8705f"); p.ink(door, 1.4, 0.6);
      const f2 = p.box(152, BASE - 80, 138, 70, 60, LIL, -1);
      p.windows(f2.front, 3, 1, 14, 16, 28, 34, 42, 0, 0.45);
      p.windows(f2.side, 2, 1, 8, 16, 16, 30, 26, 0, 0.5);
      const f3 = p.box(126, BASE - 150, 156, 70, 60, LIL, 1);
      p.windows(f3.front, 3, 1, 16, 14, 30, 40, 46, 0, 0.45);
      p.windows(f3.side, 2, 1, 8, 16, 16, 30, 26, 0, 0.5);
      // the back of the building, turned to face you
      p.box(158, BASE - 220, 130, 70, 60, BACKSIDE, -1);
      p.stroke([[172, 417], [216, 417], [172, 441], [216, 441], [172, 465], [216, 465]], "#efe7ff", 3);
      p.box(236, BASE - 238, 30, 20, 10, AC, 1);
      p.box(236, BASE - 262, 30, 18, 10, AC, 1);
      p.stroke(quad([280, BASE - 290], [283, BASE - 255], [280, BASE - 220], 6), "#8466dc", 6);
      const f5 = p.box(140, BASE - 290, 146, 56, 60, LIL, 1);
      p.windows(f5.front, 4, 1, 12, 14, 24, 26, 34, 0, 0.5);
      const roofY = BASE - 346;
      p.cyl(140 + 40 + V.x * 30, roofY + V.y * 30, 18, 34, { top: "#f7f2ff", front: "#c4adfb", side: "#a98df0" });
      const ax = 140 + 112 + V.x * 34, ay = roofY + V.y * 34;
      p.stroke([[ax, ay], [ax + 2, ay - 70]], "#c4adfb", 3.5);
      p.stroke([[ax - 12, ay - 44], [ax + 14, ay - 48]], "#c4adfb", 3.5);
      p.stroke([[ax - 8, ay - 58], [ax + 12, ay - 61]], "#c4adfb", 3.5);
      p.stroke([[290, 500], [314, 500]], INK, 3);
      p.signBox(312, 612, 36, 140);
      p.person(244, BASE - 150, 0.9, "#4502ab");
    },
  );

  const fx = 670 + V.x * 100, fy = BASE - 250 + V.y * 100;
  const p1: Pt = [520 + V.x * 70, BASE - 250 + V.y * 70], p2: Pt = [620 + V.x * 70, BASE - 250 + V.y * 70];
  const experience = building(
    "experience", boil, { x: 395, y: 330, w: 380, h: 380 }, { x: 570, y: 670 },
    [lbl("EXPERIENCE", 610, p1[1] - 47, 24, { spacing: 1, rotate: -1.2 }), lbl("NOW · AIT", fx + 44, fy - 47, 12, { spacing: 0.5, color: "#e8705f", font: "sans" })],
    (p) => p.shadow(408, BASE, 250, 100),
    (p) => {
      const e = p.box(470, BASE, 200, 250, 100, LIL, 1, true);
      p.windows(e.front, 4, 4, 18, 18, 32, 30, 46, 42, 0.42);
      p.windows(e.right, 2, 5, 14, 18, 22, 28, 40, 42, 0.45);
      p.windows(e.left, 2, 5, 14, 18, 22, 28, 40, 42, 0.45);
      p.poly(rect(546, 643, 48, 54), "#7a58d6"); p.ink(rect(546, 643, 48, 54));
      p.stroke([[570, 645], [570, 697]], "#efe7ff", 3);
      p.box(536, BASE - 52, 68, 8, 16, CORAL, 1);
      // roof seen from above: helipad and a dish
      p.stroke([...Array(24)].map((_, i) => [100 + 30 * Math.cos((i / 24) * Math.PI * 2), 50 + 29 * Math.sin((i / 24) * Math.PI * 2)] as Pt), "#cbb6ff", 4, { closed: true, tf: e.top });
      p.stroke([[90, 38], [90, 62]], "#cbb6ff", 4, { tf: e.top });
      p.stroke([[110, 38], [110, 62]], "#cbb6ff", 4, { tf: e.top });
      p.stroke([[90, 50], [110, 50]], "#cbb6ff", 4, { tf: e.top });
      p.stroke(quad([160, 30], [174, 20], [186, 34], 5), "#a98df0", 3, { tf: e.top });
      p.stroke([[173, 26], [175, 38]], "#a98df0", 3, { tf: e.top });
      p.stroke([p1, [p1[0] + 1, p1[1] - 26]], INK, 4);
      p.stroke([p2, [p2[0] - 1, p2[1] - 26]], INK, 4);
      p.signBox(515, p1[1] - 24, 190, 46);
      p.stroke([[fx, fy], [fx + 1, fy - 62]], INK, 3);
      p.box(fx + 1, fy - 34, 86, 26, 3, CREAM, 1);
    },
  );

  const hx = 820, hy = BASE - 72, hw = 180, hh = 64, ix = V.x * 70, iy = V.y * 70;
  const toolbox = building(
    "toolbox", boil, { x: 780, y: 440, w: 330, h: 270 }, { x: hx + hw / 2, y: hy + hh / 2 },
    [lbl("TOOLBOX", 937, BASE - 101, 16, { spacing: 3 })],
    (p) => p.shadow(800, BASE, 120, 120),
    (p) => {
      p.box(800, BASE, 220, 120, 120, LIL, 1);
      for (let i = 0; i < 4; i++) p.saw(800 + i * 55, BASE - 120, 55, 34, 120, LIL);
      p.box(990, BASE - 140, 24, 80, 24, BACKSIDE, 1);
      // cut-away: you see inside, floor from above, a window onto a different sky
      p.raw(`<clipPath id="hole"><rect x="${hx}" y="${hy}" width="${hw}" height="${hh}"/></clipPath>`);
      p.group({ "clip-path": "url(#hole)" }, () => {
        p.poly(rect(hx, hy - 4, hw + 4, hh + 8), "#3d1f8a", {}, 0);
        p.poly(rect(hx + ix, hy + iy, hw, hh), "#6a43cf");
        p.poly(rect(hx + ix + 112, hy + iy + 8, 46, 30), "#ffb3a8", {}, 1);
        p.ellipse(hx + ix + 140, hy + iy + 20, 6, 6, "#e8705f");
        p.stroke(quad([hx + ix + 8, hy + iy + 22], [hx + ix + 56, hy + iy + 25], [hx + ix + 104, hy + iy + 22], 6), "#cbb6ff", 3);
        p.stroke(quad([hx + ix + 8, hy + iy + 42], [hx + ix + 56, hy + iy + 40], [hx + ix + 104, hy + iy + 42], 6), "#cbb6ff", 3);
        const leftWall: Pt[] = [[hx, hy], [hx + ix, hy + iy], [hx + ix, hy + iy + hh], [hx, hy + hh]];
        p.poly(leftWall, "#55339f"); p.hatch(leftWall);
        p.poly([[hx, hy + hh], [hx + hw, hy + hh], [hx + hw + ix, hy + hh + iy], [hx + ix, hy + hh + iy]], "#8466dc");
        p.box(hx + 40, hy + hh - 6, 26, 18, 16, CREAM, 1);
        p.box(hx + 90, hy + hh - 12, 34, 14, 22, CORAL, 1);
        p.person(hx + 150, hy + hh - 4, 1.1, "#e8705f");
      });
      p.ink(rect(hx, hy, hw, hh), 3, 0.6);
      p.signBox(862, BASE - 88, 150, 26);
    },
  );

  const about = building(
    "about", boil, { x: 1120, y: 420, w: 200, h: 290 }, { x: 1205, y: 678 },
    [lbl("ABOUT", 1205, BASE - 61, 15), lbl("i", 1205, BASE - 161, 18, { color: "#4502ab", spacing: 0 })],
    (p) => p.shadow(1140, BASE, 200, 100),
    (p, rnd) => {
      const a = p.box(1140, BASE, 130, 140, 100, LIL, 1);
      const slope = p.gable(1140, BASE - 140, 130, 62, 100, LIL);
      p.poly(rect(34, 34, 24, 30), "#e8705f", { transform: slope }, 1);
      p.ellipse(52, 50, 2.5, 2.5, "#13081f", { transform: slope });
      p.cat(1236, BASE - 196);
      p.ellipse(1205, BASE - 162, 12, 12, "#fff6ea");
      p.ink([...Array(16)].map((_, i) => [1205 + 12 * Math.cos((i / 16) * Math.PI * 2), BASE - 162 + 12 * Math.sin((i / 16) * Math.PI * 2)] as Pt), 1.4, 0.6);
      p.poly(rect(14, 14, 102, 56), "#6a43cf", { transform: a.front }, 1);
      const bc = ["#efe7ff", "#e8705f", "#cbb6ff", "#fff6ea", "#a88cf2"];
      for (let i = 0; i < 10; i++) {
        const hgt = 30 + rnd() * 18;
        p.poly(rect(18 + i * 9.6, 66 - hgt, 7 + rnd() * 2, hgt), bc[i % 5], { transform: a.front }, 0.6);
      }
      p.ink(rect(14, 14, 102, 56), 1.7, 0.55, a.front);
      const door = qpath([1190, 697], [[0, -13, 0, -26], [0, -15, 15, -15], [15, 0, 15, 15], [0, 13, 0, 26]]);
      p.poly(door, "#4502ab"); p.ink(door, 1.4, 0.6);
      const steps: Pt[] = [[6, 140]];
      for (let i = 0; i < 7; i++) { const [x, y] = steps[steps.length - 1]; steps.push([x + 10, y], [x + 10, y - 16]); }
      const [lx, ly] = steps[steps.length - 1];
      steps.push([lx + 10, ly], [lx + 10, ly - 12]);
      p.stroke(steps, "#8466dc", 5, { tf: a.side });
      p.signBox(1158, BASE - 50, 94, 22);
    },
  );

  const contact = building(
    "contact", boil, { x: 1325, y: 500, w: 265, h: 210 }, { x: 1455, y: 624 },
    [lbl("CONTACT", 1455, BASE - 29, 14)],
    (p) => p.shadow(1380, BASE, 110, 80),
    (p) => {
      const c = p.box(1380, BASE, 150, 110, 80, LIL, -1);
      p.poly(rect(30, 20, 70, 26), "#d9c9ff", { transform: c.top }, 1);
      p.box(1415, BASE - 48, 80, 50, 5, CREAM, 1);
      p.stroke([...quad([1417, 601], [1437, 615], [1455, 627], 5), ...quad([1455, 627], [1473, 615], [1493, 601], 5).slice(1)], "#e8705f", 4);
      p.signBox(1405, BASE - 18, 100, 22);
      p.cyl(1552, BASE + 2, 15, 56, { top: "#f2aa9f", front: "#e8705f", side: "#c95a4c" });
      p.poly(rect(1544, BASE - 36, 16, 4), "#13081f", {}, 0.2);
    },
  );

  return { work, experience, toolbox, about, contact };
}

function buildLayers(boil: number): Record<LayerId, Piece[]> {
  const sky = drawPiece("sky", boil, (p) => {
    const stars: [number, number, number, number][] = [[120, 80, 2, 0.7], [340, 40, 1.5, 0.5], [520, 110, 2, 0.6], [760, 60, 1.5, 0.5], [980, 30, 2, 0.7], [1180, 90, 1.5, 0.5], [1420, 50, 2, 0.6], [1540, 130, 1.5, 0.5]];
    p.raw(stars.map(([cx, cy, r, o]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff6ea" opacity="${o}"/>`).join(""));
    p.ellipse(1250, 300, 120, 120, "#e8705f", { opacity: 0.14 });
    p.ellipse(1250, 300, 70, 70, "#e8705f");
    p.stroke(quad([1200, 280], [1250, 258], [1300, 280], 8), "#f0a093", 4, { opacity: 0.7 });
    p.stroke(quad([1196, 310], [1250, 290], [1304, 310], 8), "#f0a093", 4, { opacity: 0.7 });
  }, { box: { x: 0, y: 0, w: 1600, h: 440 } });

  const range1: Pt[] = [[-150, 640], [200, 500], [380, 590], [540, 450], [720, 590], [900, 470], [1100, 590], [1260, 460], [1440, 580], [1750, 480], [1750, 800], [-150, 800]];
  const range2: Pt[] = [[-150, 700], [140, 560], [260, 630], [420, 500], [560, 630], [700, 520], [880, 650], [1020, 540], [1180, 640], [1320, 520], [1480, 630], [1750, 540], [1750, 800], [-150, 800]];
  const mountains = drawPiece("mountains", boil, (p) => {
    p.poly(range1, "#b9a0f5", { opacity: 0.55 }, 3);
    p.poly(range2, "#9d7fe6", { opacity: 0.65 }, 3);
    p.poly(range2, "url(#dots)", {}, 3);
  }, { box: { x: -150, y: 430, w: 1900, h: 370 } });
  const cloudA = drawPiece("cloud-a", boil, (p) => {
    p.poly(qpath([70, 312], [[10, -26, 40, -22], [14, -24, 46, -14], [22, -20, 50, -2], [30, -6, 40, 18], [30, 4, 24, 20]]), "#e4d6ff", { opacity: 0.85 }, 0.5);
    p.poly(qpath([560, 392], [[8, -20, 34, -16], [16, -20, 44, -8], [28, -10, 42, 10], [28, 0, 30, 14]]), "#e4d6ff", { opacity: 0.85 }, 0.5);
  }, { anim: "drift" });
  const cloudB = drawPiece("cloud-b", boil, (p) => {
    p.poly(qpath([1330, 212], [[12, -24, 42, -20], [18, -22, 50, -8], [26, -12, 44, 8], [30, 2, 32, 20]]), "#cbb6ff", { opacity: 0.7 }, 0.5);
    p.poly(qpath([980, 430], [[10, -18, 34, -14], [18, -16, 40, -4], [24, -4, 30, 18]]), "#cbb6ff", { opacity: 0.7 }, 0.5);
  }, { anim: "drift-slow" });

  const far = drawPiece("far", boil, (p, rnd) => {
    for (let i = 0; i < 28; i++) {
      const w = 40 + rnd() * 46, h = 70 + rnd() * 210, x = -120 + i * 68 + rnd() * 24;
      p.box(x, 690, w, h, 26, FAR, rnd() > 0.5 ? 1 : -1, false, false);
      if (rnd() > 0.5) { const ax = x + w * rnd(); p.stroke([[ax, 690 - h], [ax, 690 - h - 18 - rnd() * 20]], "#9a7de6", 3); }
    }
  });

  const islandA = drawPiece("island-a", boil, (p) => {
    p.island(40, 240, 150);
    const h = p.box(70, 230, 46, 44, 30, LIL, 1);
    p.gable(70, 186, 46, 24, 30, LIL);
    p.windows(h.front, 1, 1, 15, 12, 16, 16, 0, 0, 1);
    p.tree(152, 232, 0.55);
    p.person(132, 231, 0.8, "#4502ab");
  }, { anim: "bob" });
  const islandB = drawPiece("island-b", boil, (p) => {
    p.island(1390, 400, 160);
    const t = p.box(1420, 392, 34, 90, 26, LIL, -1);
    p.windows(t.front, 1, 3, 10, 12, 14, 14, 0, 26, 0.6);
    p.box(1470, 392, 50, 44, 26, BACKSIDE, 1);
    p.cyl(1500, 340, 12, 22, { top: "#f7f2ff", front: "#c4adfb", side: "#a98df0" });
    p.bunting([1437, 302], [1500, 318], 10, 6);
  }, { anim: "bob-slow" });
  const islandC = drawPiece("island-c", boil, (p) => {
    p.island(880, 300, 80);
    p.box(898, 292, 30, 30, 22, CORAL, 1);
    p.cat(935, 290);
  }, { anim: "bob-fast" });

  const street = drawPiece("street", boil, (p, rnd) => {
    const slab = p.box(40, 800, 1520, 80, 120, { top: "#d3c1ff", front: "#5b3bb8", side: "#4a2a9e", left: "#4a2a9e" }, 1);
    const wave = (y: number, a: number, f: number, ph: number): Pt[] => Array.from({ length: 39 }, (_, i) => [40 + i * 40, y + a * Math.sin((i * 40) / f + ph)] as Pt);
    p.stroke(wave(748, 3, 130, 0), "#4a2a9e", 5);
    p.stroke(wave(774, 2.5, 170, 1), "#4a2a9e", 4);
    p.raw(Array.from({ length: 46 }, () => `<ellipse cx="${(40 + rnd() * 1520).toFixed(1)}" cy="${(728 + rnd() * 64).toFixed(1)}" rx="${(2 + rnd() * 4).toFixed(1)}" ry="${(1.5 + rnd() * 2.5).toFixed(1)}" fill="#7d5bd6"/>`).join(""));
    const under: Pt[] = [[40, 800]];
    for (let x = 80; x < 1560; x += 46) under.push([x, 806 + rnd() * 54]);
    under.push([1560, 800], [1560 + V.x * 120, 800 + V.y * 120]);
    p.poly(under, "#3d1f8a"); p.hatch(under); p.ink(under);
    p.poly(rect(0, 4, 1520, 28), "#3a1a8c", { transform: slab.top }, 1);
    for (let u = 20; u < 1500; u += 90) p.poly(rect(u + (rnd() * 12 - 6), 16, 44 + (rnd() * 12 - 6), 4), "#fff6ea", { opacity: 0.5, transform: slab.top }, 1);
    p.poly(rect(0, 32, 1520, 12), "#f2eaff", { transform: slab.top }, 1);
    p.bunting([282, 562], [440, 520], 26, 9);
    p.bunting([1007, BASE - 220], [1205, BASE - 205], 30, 10);
    p.person(730, 711, 1, "#fff6ea");
  });

  const front = drawPiece("front", boil, (p) => {
    for (const [x, y, s] of [[395, 724, 1.1], [748, 728, 0.9], [1100, 724, 1], [1300, 730, 0.8]]) p.tree(x, y, s);
    for (const [x, y] of [[70, 726], [1530, 726]]) {
      p.ellipse(x + 14, y - 92, 26, 26, "#e8705f", { opacity: 0.18 });
      p.stroke([...quad([x, y], [x - 2, y - 46], [x, y - 92], 6), ...quad([x, y - 92], [x + 8, y - 94], [x + 14, y - 90], 3).slice(1)], "#13081f", 4);
      p.ellipse(x + 14, y - 88, 7, 7, "#e8705f");
    }
  });
  const fog = (name: string, pts: Pt[]) =>
    drawPiece(name, boil, (p) => p.group({ filter: "url(#blur6)" }, () => void p.poly(pts, "#e4d6ff", { opacity: 0.85 }, 0.5)), { pad: 30, defs: BLUR_DEFS });
  const fogL = fog("fog-left", qpath([-120, 860], [[20, -60, 90, -50], [40, -50, 110, -20], [60, -20, 90, 20], [60, 0, 60, 50]]));
  const fogR = fog("fog-right", qpath([1380, 870], [[20, -50, 90, -40], [40, -40, 100, -12], [70, -6, 90, 52]]));

  return {
    sky: [strip(sky)],
    mountains: [strip(mountains), strip(cloudA), strip(cloudB)],
    far: [strip(far)],
    islands: [strip(islandA), strip(islandB), strip(islandC)],
    street: [strip(street)],
    front: [strip(front), strip(fogL), strip(fogR)],
  };
}

export function buildCity(boilSeed: number): CityArt {
  return { layers: buildLayers(boilSeed), buildings: buildBuildings(boilSeed) };
}
