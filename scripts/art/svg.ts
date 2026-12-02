import type { Box } from "./geom";

const esc = (v: string | number) => String(v).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

export function tag(name: string, attrs: Record<string, string | number>, children?: string): string {
  const a = Object.entries(attrs).map(([k, v]) => ` ${k}="${esc(v)}"`).join("");
  return children === undefined ? `<${name}${a}/>` : `<${name}${a}>${children}</${name}>`;
}

export const PATTERN_DEFS =
  `<pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="7" stroke="#3a1a8c" stroke-width="1.6" opacity=".3"/></pattern>` +
  `<pattern id="dots" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="#3a1a8c" opacity=".22"/><circle cx="6.5" cy="6.5" r="1" fill="#3a1a8c" opacity=".16"/></pattern>`;

export function svgDoc(box: Box, body: string, defs = ""): string {
  const vb = `${box.x.toFixed(1)} ${box.y.toFixed(1)} ${box.w.toFixed(1)} ${box.h.toFixed(1)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${box.w.toFixed(1)}" height="${box.h.toFixed(1)}"><defs>${PATTERN_DEFS}${defs}</defs>${body}</svg>`;
}
