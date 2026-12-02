export type Pt = [number, number];
export interface Box { x: number; y: number; w: number; h: number }

/** Insert points so no segment is longer than maxSeg. Original vertices are kept. */
export function subdivide(points: Pt[], maxSeg: number, closed = false): Pt[] {
  const out: Pt[] = [];
  const n = points.length;
  const last = closed ? n : n - 1;
  for (let i = 0; i < n; i++) {
    const a = points[i];
    out.push(a);
    if (i >= last) continue;
    const b = points[(i + 1) % n];
    const steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / maxSeg);
    for (let k = 1; k < steps; k++) out.push([a[0] + ((b[0] - a[0]) * k) / steps, a[1] + ((b[1] - a[1]) * k) / steps]);
  }
  return out;
}

/** Offset each point by smooth noise: the "hand" that makes edges waver. */
export function wobble(points: Pt[], noise: (x: number, y: number) => number, amp: number, freq: number): Pt[] {
  return points.map(([x, y]) => [x + amp * noise(x * freq, y * freq), y + amp * noise(x * freq + 97, y * freq + 31)]);
}

/** Parse "translate(a b)" or "matrix(a b c d e f)" into a function mapping local → scene. */
export function parseTransform(tf?: string): (p: Pt) => Pt {
  if (!tf) return (p) => p;
  const nums = (tf.match(/-?\d*\.?\d+(e-?\d+)?/g) ?? []).map(Number);
  if (tf.startsWith("translate")) {
    const [tx, ty = 0] = nums;
    return ([x, y]) => [x + tx, y + ty];
  }
  const [a, b, c, d, e, f] = nums;
  return ([x, y]) => [a * x + c * y + e, b * x + d * y + f];
}

export const rect = (x: number, y: number, w: number, h: number): Pt[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

export function ellipsePts(cx: number, cy: number, rx: number, ry: number, n = 24): Pt[] {
  return Array.from({ length: n }, (_, i) => [cx + rx * Math.cos((i / n) * Math.PI * 2), cy + ry * Math.sin((i / n) * Math.PI * 2)] as Pt);
}

/** Sample a quadratic Bézier from a through control c to b. */
export function quad(a: Pt, c: Pt, b: Pt, n = 8): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]] as Pt;
  });
}
