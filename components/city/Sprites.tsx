/**
 * Small moving details drawn live (not baked). Each one is its own small <svg> element positioned in the scene,
 * and the CSS animation runs on that element, so the browser composites it instead of repainting a big layer.
 * Coordinates are scene units (1600×900).
 */
import type { RoomId } from "@/app/data/types";
import { placeIn, SCENE_BOX } from "./BoilImage";

type Box = { x: number; y: number; w: number; h: number };
const INK = "#2b0f6e";
const BASE = 697;

function Sprite({ box, frame = SCENE_BOX, className, children }: { box: Box; frame?: Box; className: string; children: React.ReactNode }) {
  return (
    <svg className={`sprite ${className}`} viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} style={placeIn(box, frame)} aria-hidden>
      {children}
    </svg>
  );
}

function Person({ x, y, s = 1, shirt = "#ff4b3e" }: { x: number; y: number; s?: number; shirt?: string }) {
  return (
    <g>
      <circle cx={x} cy={y - 19 * s} r={3.6 * s} fill={INK} />
      <path d={`M${x - 4.5 * s} ${y - 8 * s} q0 ${-7 * s} ${4.5 * s} ${-7 * s} q${4.5 * s} 0 ${4.5 * s} ${7 * s} z`} fill={shirt} />
      <path d={`M${x - 2.5 * s} ${y - 8 * s} l${-1 * s} ${8 * s} M${x + 2.5 * s} ${y - 8 * s} l${1.5 * s} ${8 * s}`} stroke={INK} strokeWidth={2 * s} strokeLinecap="round" />
    </g>
  );
}

/** A plain cube with depth, no wobble (it is small and keeps moving). */
function Cube({ x, y, s, front, top, side, dir = 1 }: { x: number; y: number; s: number; front: string; top: string; side: string; dir?: 1 | -1 }) {
  const vx = 0.62 * s * dir, vy = -0.42 * s;
  const fx = dir > 0 ? x + s : x;
  return (
    <g stroke={INK} strokeOpacity={0.5} strokeWidth={1.4} strokeLinejoin="round">
      <polygon points={`${fx},${y} ${fx + vx},${y + vy} ${fx + vx},${y - s + vy} ${fx},${y - s}`} fill={side} />
      <polygon points={`${x},${y - s} ${x + s},${y - s} ${x + s + vx},${y - s + vy} ${x + vx},${y - s + vy}`} fill={top} />
      <rect x={x} y={y - s} width={s} height={s} fill={front} />
    </g>
  );
}

function Gear({ cx, cy, r, color }: { cx: number; cy: number; r: number; color: string }) {
  return (
    <g transform={`translate(${cx} ${cy})`} fill={color}>
      <circle r={r * 0.78} />
      {[0, 45, 90, 135].map((a) => (
        <rect key={a} x={-r * 0.2} y={-r} width={r * 0.4} height={r * 2} rx={2} transform={`rotate(${a})`} />
      ))}
      <circle r={r * 0.28} fill="#efe7ff" />
    </g>
  );
}

export function SkySprites({ openToWork }: { openToWork: boolean }) {
  const banner = openToWork ? "OPEN TO AI ROLES" : "PAWEE · AI ENGINEER";
  return (
    <>
      <Sprite box={{ x: -4, y: 112, w: 300, h: 52 }} className="plane">
        <g transform="translate(0 140)">
          <path d="M0 -12 h190 l-6 13 l6 13 h-190 z" fill="#ff4b3e" />
          <text x="95" y="6" textAnchor="middle" fontFamily="var(--font-sans), sans-serif" fontWeight="700" fontSize="12" letterSpacing="2" fill="#fff6ea">
            {banner}
          </text>
          <path d="M190 1 q18 -4 36 0" stroke="#fff6ea" strokeWidth="1.5" fill="none" />
          <path d="M226 -6 h52 q14 2 12 9 q-2 7 -14 7 h-50 z" fill="#fff6ea" />
          <path d="M248 -6 l10 -14 h8 l-4 14 z M244 10 l10 12 h8 l-4 -12 z" fill="#cbb6ff" />
        </g>
      </Sprite>
      <Sprite box={{ x: 196, y: 226, w: 50, h: 48 }} className="birds">
        <g fill="none" stroke="#13081f" strokeWidth="2" strokeLinecap="round">
          <g transform="translate(200 250)"><path className="flap" d="M0 0 q6 -6 12 0 q6 -6 12 0" /></g>
          <g transform="translate(236 236)"><path className="flap" style={{ animationDelay: "-.2s" }} d="M0 0 q5 -5 10 0 q5 -5 10 0" /></g>
          <g transform="translate(222 270)"><path className="flap" style={{ animationDelay: "-.35s" }} d="M0 0 q4 -4 8 0 q4 -4 8 0" /></g>
        </g>
      </Sprite>
    </>
  );
}

export function StreetSprites() {
  return (
    <>
      <Sprite box={{ x: 350, y: 686, w: 20, h: 24 }} className="walk">
        <Person x={360} y={709} s={1.05} />
      </Sprite>
      <Sprite box={{ x: 1032, y: 686, w: 30, h: 24 }} className="walk w2">
        <Person x={1040} y={709} shirt="#4502ab" />
        <Person x={1054} y={709} s={0.95} shirt="#fff6ea" />
      </Sprite>
    </>
  );
}

export function FrontSprites() {
  return (
    <>
      <Sprite box={{ x: 56, y: 154, w: 90, h: 80 }} className="bob">
        <Cube x={60} y={230} s={50} front="#e6dbff" top="#f7f2ff" side="#c9b4fb" />
      </Sprite>
      <Sprite box={{ x: 1160, y: 134, w: 46, h: 40 }} className="bob-fast">
        <Cube x={1180} y={170} s={22} front="#ff4b3e" top="#ff9a90" side="#c22e24" dir={-1} />
      </Sprite>
      <Sprite box={{ x: 1466, y: 104, w: 58, h: 50 }} className="bob-slow">
        <Cube x={1490} y={150} s={28} front="#e6dbff" top="#f7f2ff" side="#ad92f1" dir={-1} />
      </Sprite>
    </>
  );
}

/** Details that belong to a building and lift with it. Positioned relative to its hit box. */
export function BuildingSprites({ id, hit }: { id: RoomId; hit: Box }) {
  if (id === "work")
    return (
      <>
        <Sprite box={{ x: 246, y: 529, w: 10, h: 12 }} frame={hit} className="wave">
          <path d={`M248 ${BASE - 158} l6 -8`} stroke={INK} strokeWidth="2" strokeLinecap="round" />
        </Sprite>
        <Sprite box={{ x: 268, y: 257, w: 15, h: 15 }} frame={hit} className="blink">
          <circle cx={275.1} cy={264.7} r={6} fill="#ff4b3e" />
        </Sprite>
      </>
    );
  if (id === "toolbox")
    return (
      <>
        <Sprite box={{ x: 995, y: 453, w: 24, h: 24 }} frame={hit} className="smoke">
          <circle cx={1007} cy={BASE - 232} r={10} fill="#efe7ff" />
        </Sprite>
        <Sprite box={{ x: 1003, y: 455, w: 20, h: 20 }} frame={hit} className="smoke s2">
          <circle cx={1013} cy={BASE - 232} r={8} fill="#efe7ff" />
        </Sprite>
        <Sprite box={{ x: 991, y: 454, w: 22, h: 22 }} frame={hit} className="smoke s3">
          <circle cx={1002} cy={BASE - 232} r={9} fill="#efe7ff" />
        </Sprite>
        <Sprite box={{ x: 815, y: 569, w: 48, h: 48 }} frame={hit} className="gear">
          <Gear cx={839} cy={BASE - 104} r={22} color="#c22e24" />
        </Sprite>
        <Sprite box={{ x: 810, y: 573, w: 48, h: 48 }} frame={hit} className="gear">
          <Gear cx={834} cy={BASE - 100} r={22} color="#ff4b3e" />
        </Sprite>
      </>
    );
  if (id === "contact")
    return (
      <Sprite box={{ x: 1478, y: 558, w: 34, h: 22 }} frame={hit} className="paper-plane">
        <path d="M1480 560 l30 9 l-30 9 l7 -9 z" fill="#fff6ea" stroke={INK} strokeWidth="1.2" strokeOpacity="0.5" />
      </Sprite>
    );
  return null;
}
