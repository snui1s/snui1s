/**
 * Three generic "paintings" for the Work gallery, drawn with the same hand as the city.
 * They are not tied to a project: frame 1 shows painting 1, and so on, so projects can change freely.
 */
import { drawPiece, type Piece } from "./city";
import { rect, type Pt } from "./geom";
import { BACKSIDE, CORAL, CREAM, INK, LIL } from "./pen";

export const PAINTING = { w: 480, h: 360 } as const;
const BOX = { x: 0, y: 0, w: PAINTING.w, h: PAINTING.h };

export function buildPaintings(boil: number): Piece[] {
  // 1 · a landscape: purple hills, a soft coral sun, a little house
  const landscape = drawPiece("painting-1", boil, (p) => {
    p.poly(rect(-10, -10, 500, 380), "#5b2fc4", {}, 0);
    p.poly(rect(-10, -10, 500, 200), "#6a3fd0", {}, 0);
    p.ellipse(340, 120, 52, 52, "#e8705f");
    p.ellipse(340, 120, 80, 80, "#e8705f", { opacity: 0.18 });
    const far: Pt[] = [[-10, 230], [80, 170], [170, 215], [270, 150], [380, 210], [490, 170], [490, 370], [-10, 370]];
    p.poly(far, "#9d7fe6");
    p.poly(far, "url(#dots)");
    const near: Pt[] = [[-10, 280], [120, 240], [240, 275], [360, 245], [490, 270], [490, 370], [-10, 370]];
    p.poly(near, "#cbb6ff");
    p.ink(near);
    const h = p.box(110, 300, 70, 54, 34, LIL, 1);
    p.gable(110, 246, 70, 30, 34, LIL);
    p.windows(h.front, 2, 1, 10, 14, 16, 16, 34, 0, 0.6);
    p.tree(225, 300, 0.7);
    p.stroke([[40, 70], [52, 62], [64, 70]], INK, 2);
    p.stroke([[70, 50], [80, 43], [90, 50]], INK, 2);
  }, { box: BOX });

  // 2 · a still life: a stack of boxes and a potted plant on a table
  const stillLife = drawPiece("painting-2", boil, (p) => {
    p.poly(rect(-10, -10, 500, 380), "#efe7ff", {}, 0);
    for (let x = 20; x < 480; x += 44) p.stroke([[x, -10], [x + 3, 270]], "#e3d6ff", 12, { cap: "butt" });
    const table: Pt[] = [[-10, 270], [490, 262], [490, 370], [-10, 370]];
    p.poly(table, "#a98df0");
    p.hatch(table);
    p.ink(table);
    p.box(70, 280, 110, 70, 50, CORAL, 1);
    p.box(95, 210, 80, 56, 40, LIL, -1);
    p.box(112, 154, 50, 40, 30, BACKSIDE, 1);
    p.cyl(330, 282, 34, 60, { top: "#f2aa9f", front: "#e8705f", side: "#c95a4c" });
    for (const [x, y, r] of [[318, 200, -24], [342, 190, 18], [330, 175, -4]] as const) {
      const leaf: Pt[] = Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2;
        const lx = 12 * Math.cos(a), ly = 34 * Math.sin(a);
        const rr = (r * Math.PI) / 180;
        return [x + lx * Math.cos(rr) - ly * Math.sin(rr), y + lx * Math.sin(rr) + ly * Math.cos(rr)];
      });
      p.poly(leaf, "#5b31c4", {}, 0.5);
      p.ink(leaf, 1.2, 0.5);
    }
    p.box(390, 268, 50, 14, 30, CREAM, 1);
  }, { box: BOX });

  // 3 · a floating island at night with a tower and a cat
  const island = drawPiece("painting-3", boil, (p) => {
    p.poly(rect(-10, -10, 500, 380), "#2a0f6e", {}, 0);
    p.raw([[40, 40], [120, 90], [200, 30], [300, 70], [420, 40], [450, 120], [70, 160], [380, 150]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 1.5 : 2.2}" fill="#fff6ea" opacity="0.7"/>`).join(""));
    p.ellipse(400, 80, 26, 26, "#fff6ea");
    p.ellipse(410, 74, 22, 22, "#2a0f6e");
    p.island(130, 240, 220);
    const t = p.box(170, 228, 50, 120, 30, LIL, -1);
    p.windows(t.front, 1, 4, 16, 12, 18, 16, 0, 26, 0.5);
    p.box(240, 228, 70, 50, 30, BACKSIDE, 1);
    p.cat(320, 226);
    p.bunting([195, 108], [275, 178], 12, 6);
    p.poly([[30, 300], [70, 286], [120, 300], [80, 312]], "#cbb6ff", { opacity: 0.6 }, 0.5);
    p.poly([[360, 320], [410, 306], [460, 322], [410, 332]], "#cbb6ff", { opacity: 0.5 }, 0.5);
  }, { box: BOX });

  return [landscape, stillLife, island].map(({ name, svg, box }) => ({ name, svg, box }));
}
