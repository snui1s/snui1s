/** The inside of a building, ported from the mock's drawRoom(). One shared room, tinted per RoomId. */
import { ROOMS } from "@/app/data/rooms";
import type { RoomId } from "@/app/data/types";
import { drawPiece, type Piece } from "./city";
import { quad, rect, type Pt } from "./geom";
import { INK } from "./pen";

const rotate = (pts: Pt[], deg: number, cx: number, cy: number): Pt[] => {
  const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
};
const ellipse = (cx: number, cy: number, rx: number, ry: number, n = 20): Pt[] =>
  Array.from({ length: n }, (_, i) => [cx + rx * Math.cos((i / n) * Math.PI * 2), cy + ry * Math.sin((i / n) * Math.PI * 2)] as Pt);

export function buildRoom(id: RoomId, boilSeed: number): Piece {
  const c = ROOMS[id];
  const { name, svg, box } = drawPiece(`room-${id}`, boilSeed, (p, rnd) => {
    p.poly(rect(260, 120, 1080, 580), c.wall, {}, 2);
    for (let x = 300; x < 1330; x += 64) {
      const dx = rnd() * 4 - 2;
      p.stroke(quad([x + dx, 124], [x + dx + (rnd() * 8 - 4), 410], [x + dx + (rnd() * 6 - 3), 696], 10), c.stripe, 14, { cap: "butt" });
    }
    const ceiling: Pt[] = [[-60, -60], [1660, -60], [1340, 120], [260, 120]];
    p.poly(ceiling, "#d4c2ff"); p.ink(ceiling);
    const lw: Pt[] = [[-60, -60], [260, 120], [260, 700], [-60, 960]];
    const rw: Pt[] = [[1660, -60], [1340, 120], [1340, 700], [1660, 960]];
    p.poly(lw, "#cbb6ff"); p.hatch(lw); p.ink(lw);
    p.poly(rw, "#d4c2ff"); p.ink(rw);
    const floor: Pt[] = [[260, 700], [1340, 700], [1660, 960], [-60, 960]];
    p.poly(floor, "#a98df0"); p.ink(floor);
    for (let i = -9; i <= 9; i++) { const xb = 800 + i * 60; p.stroke([[xb, 700], [800 + (xb - 800) * 2.1, 960]], "#8466dc", 2, { opacity: 0.6 }); }
    p.poly(rect(260, 686, 1080, 14), "#8466dc", {}, 1);
    // window onto the city and a clock — left out of the Work room, whose wall holds the paintings
    if (id !== "work") {
    p.poly(rect(1080, 190, 190, 210), "#fff6ea", {}, 2); p.ink(rect(1080, 190, 190, 210), 2);
    p.poly(rect(1094, 204, 162, 182), "#6a2fd1", {}, 1);
    p.ellipse(1210, 260, 20, 20, "#e8705f");
    for (let i = 0; i < 6; i++) { const h = 30 + rnd() * 70; p.poly(rect(1098 + i * 26, 386 - h, 20, h), "#9d7fe6", {}, 1); }
    p.stroke([[1175, 204], [1175, 386]], "#fff6ea", 7);
    p.stroke([[1094, 296], [1256, 296]], "#fff6ea", 7);
    // clock
    p.ellipse(380, 210, 30, 30, "#fff6ea"); p.ink(ellipse(380, 210, 30, 30), 2, 0.6);
    p.stroke([[380, 210], [380, 192]], INK, 3);
    p.stroke([[380, 210], [392, 216]], INK, 3);
    }
    // the door you came in through
    const door: Pt[] = [[80, 340], [190, 384], [190, 740], [80, 800]];
    p.poly(door, "#4502ab"); p.ink(door, 2);
    p.ellipse(172, 560, 5, 5, "#e8705f");
    // lamp
    p.stroke(quad([800, -10], [802, 30], [800, 62], 6), INK, 2);
    p.ellipse(800, 108, 150, 60, "#fff6ea", { opacity: 0.18 });
    const shade: Pt[] = [[770, 62], [830, 62], [856, 98], [744, 98]];
    p.poly(shade, "#e8705f"); p.ink(shade);
    // rug and plant
    p.ellipse(800, 830, 380, 56, c.rug);
    p.ink(ellipse(800, 830, 380, 56, 40), 1.5, 0.4);
    p.raw(`<ellipse cx="800" cy="830" rx="320" ry="40" fill="none" stroke="#fff6ea" stroke-width="4" stroke-dasharray="14 10"/>`);
    for (const [x, y, l, r] of [[1455, 760, 60, -30], [1440, 740, 70, 20], [1470, 735, 64, -50], [1450, 720, 56, 5]]) {
      const leaf = rotate(ellipse(x, y, 14, l / 2, 16), r, x, y + l / 2);
      p.poly(leaf, "#5b31c4", {}, 0.5); p.ink(leaf, 1.2, 0.5);
    }
    const pot: Pt[] = [[1420, 790], [1490, 790], [1480, 860], [1430, 860]];
    p.poly(pot, "#e8705f"); p.ink(pot);
  }, { box: { x: 0, y: 0, w: 1600, h: 900 } });
  return { name, svg, box };
}
