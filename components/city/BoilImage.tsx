"use client";

import { useState, useSyncExternalStore } from "react";
import type { ArtImage } from "@/app/data/types";

const noop = () => () => {};

/** Position (in % of a reference box) for an image drawn in 1600×900 scene units. */
export function placeIn(img: { x: number; y: number; w: number; h: number }, ref: { x: number; y: number; w: number; h: number }): React.CSSProperties {
  return {
    left: `${((img.x - ref.x) / ref.w) * 100}%`,
    top: `${((img.y - ref.y) / ref.h) * 100}%`,
    width: `${(img.w / ref.w) * 100}%`,
    height: `${(img.h / ref.h) * 100}%`,
  };
}
export const SCENE_BOX = { x: 0, y: 0, w: 1600, h: 900 };

/**
 * Three stacked frames of one hand-drawn image. Frame 1 renders on the server (works without JS);
 * frames 2–3 are added after hydration and the cycling starts once both have loaded.
 */
export function BoilImage({ img, frame = SCENE_BOX, priority = false, className = "" }: { img: ArtImage; frame?: { x: number; y: number; w: number; h: number }; priority?: boolean; className?: string }) {
  const boils = img.frames[1] !== img.frames[0];
  // false during SSR and hydration, true afterwards: frames 2–3 load after first paint
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const [loaded, setLoaded] = useState(0);
  const src = (i: number) => ({ src: img.frames[i], srcSet: `${img.frames[i]} 1x, ${img.frames2x[i]} 2x` });
  return (
    <div className={`boil ${loaded >= 2 ? "boiling" : ""} ${img.anim ?? ""} ${className}`} style={placeIn(img, frame)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img {...src(0)} alt="" width={img.w} height={img.h} decoding="async" fetchPriority={priority ? "high" : "auto"} draggable={false} />
      {boils && mounted &&
        [1, 2].map((i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={i} {...src(i)} alt="" width={img.w} height={img.h} decoding="async" draggable={false} onLoad={() => setLoaded((n) => n + 1)} />
        ))}
    </div>
  );
}
