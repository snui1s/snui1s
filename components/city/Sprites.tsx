/** Small moving details drawn live (not baked): they animate with CSS transforms only. Coordinates are scene units. */
import type { RoomId } from "@/app/data/types";

const INK = "#2b0f6e";
const BASE = 697;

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

export function SkySprites({ openToWork }: { openToWork: boolean }) {
  const banner = openToWork ? "OPEN TO AI ROLES" : "PAWEE · AI ENGINEER";
  return (
    <svg className="sprites" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden>
      <g className="plane">
        <g transform="translate(0 140)">
          <path d="M0 -12 h190 l-6 13 l6 13 h-190 z" fill="#ff4b3e" />
          <text x="95" y="6" textAnchor="middle" fontFamily="var(--font-sans), sans-serif" fontWeight="700" fontSize="12" letterSpacing="2" fill="#fff6ea">
            {banner}
          </text>
          <path d="M190 1 q18 -4 36 0" stroke="#fff6ea" strokeWidth="1.5" fill="none" />
          <path d="M226 -6 h52 q14 2 12 9 q-2 7 -14 7 h-50 z" fill="#fff6ea" />
          <path d="M248 -6 l10 -14 h8 l-4 14 z M244 10 l10 12 h8 l-4 -12 z" fill="#cbb6ff" />
        </g>
      </g>
      <g className="birds" fill="none" stroke="#13081f" strokeWidth="2" strokeLinecap="round">
        <g transform="translate(200 250)"><path className="flap" d="M0 0 q6 -6 12 0 q6 -6 12 0" /></g>
        <g transform="translate(236 236)"><path className="flap" style={{ animationDelay: "-.2s" }} d="M0 0 q5 -5 10 0 q5 -5 10 0" /></g>
        <g transform="translate(222 270)"><path className="flap" style={{ animationDelay: "-.35s" }} d="M0 0 q4 -4 8 0 q4 -4 8 0" /></g>
      </g>
    </svg>
  );
}

export function StreetSprites() {
  return (
    <svg className="sprites" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden>
      <g className="walk"><Person x={360} y={709} s={1.05} /></g>
      <g className="walk w2"><Person x={1040} y={709} shirt="#4502ab" /><Person x={1054} y={709} s={0.95} shirt="#fff6ea" /></g>
    </svg>
  );
}

export function FrontSprites() {
  return (
    <svg className="sprites" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden>
      <g className="bob"><Cube x={60} y={230} s={50} front="#e6dbff" top="#f7f2ff" side="#c9b4fb" /></g>
      <g className="bob-fast"><Cube x={1180} y={170} s={22} front="#ff4b3e" top="#ff9a90" side="#c22e24" dir={-1} /></g>
      <g className="bob-slow"><Cube x={1490} y={150} s={28} front="#e6dbff" top="#f7f2ff" side="#ad92f1" dir={-1} /></g>
    </svg>
  );
}

function Gear({ cx, cy, r, color }: { cx: number; cy: number; r: number; color: string }) {
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <g className="gear" fill={color}>
        <circle r={r * 0.78} />
        {[0, 45, 90, 135].map((a) => <rect key={a} x={-r * 0.2} y={-r} width={r * 0.4} height={r * 2} rx={2} transform={`rotate(${a})`} />)}
        <circle r={r * 0.28} fill="#efe7ff" />
      </g>
    </g>
  );
}

/** Details that belong to a building and lift with it. */
export function BuildingSprites({ id, hit }: { id: RoomId; hit: { x: number; y: number; w: number; h: number } }) {
  const vb = `${hit.x} ${hit.y} ${hit.w} ${hit.h}`;
  return (
    <svg className="sprites" viewBox={vb} preserveAspectRatio="none" aria-hidden>
      {id === "work" && (
        <>
          <path className="wave" d={`M248 ${BASE - 158} l6 -8`} stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <circle className="blink" cx={275.1} cy={264.7} r={6} fill="#ff4b3e" />
        </>
      )}
      {id === "toolbox" && (
        <>
          <circle className="smoke" cx={1007} cy={BASE - 232} r={10} fill="#efe7ff" />
          <circle className="smoke s2" cx={1013} cy={BASE - 232} r={8} fill="#efe7ff" />
          <circle className="smoke s3" cx={1002} cy={BASE - 232} r={9} fill="#efe7ff" />
          <Gear cx={839} cy={BASE - 104} r={22} color="#c22e24" />
          <Gear cx={834} cy={BASE - 100} r={22} color="#ff4b3e" />
        </>
      )}
      {id === "contact" && (
        <g transform="translate(1480 560)">
          <path className="paper" d="M0 0 L30 9 L0 18 L7 9 Z" fill="#fff6ea" stroke={INK} strokeWidth="1.2" strokeOpacity="0.5" />
        </g>
      )}
    </svg>
  );
}
