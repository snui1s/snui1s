"use client";

import Link from "next/link";
import { ROOMS } from "@/app/data/rooms";
import type { ArtBuilding, ArtLabel, RoomId } from "@/app/data/types";
import { BoilImage, placeIn, SCENE_BOX } from "./BoilImage";
import { BuildingSprites } from "./Sprites";

const ARIA: Record<RoomId, string> = {
  work: "Work: projects I built",
  experience: "Experience: where I work",
  toolbox: "Toolbox: languages and tools I use",
  about: "About me and education",
  contact: "Contact me",
};

function Label({ l, hit }: { l: ArtLabel; hit: ArtBuilding["hit"] }) {
  const style: React.CSSProperties = {
    left: `${((l.x - hit.x) / hit.w) * 100}%`,
    top: `${((l.y - hit.y) / hit.h) * 100}%`,
    fontSize: `${l.size / 16}cqw`,
    letterSpacing: `${l.spacing / 16}cqw`,
    color: l.color,
    rotate: `${l.rotate}deg`,
  };
  const cls = `label ${l.font === "sans" ? "sans" : ""} ${l.vertical ? "vertical" : ""}`;
  if (l.vertical)
    return (
      <span className={cls} style={style} aria-hidden>
        {[...l.text].map((ch, i) => (
          <span key={i} style={{ lineHeight: `${30 / 16}cqw` }}>{ch}</span>
        ))}
      </span>
    );
  return <span className={cls} style={style} aria-hidden>{l.text}</span>;
}

export function Building({ id, b, hot, onWalk }: { id: RoomId; b: ArtBuilding; hot: boolean; onWalk: (id: RoomId, e: React.MouseEvent<HTMLAnchorElement>) => void }) {
  return (
    <Link href={ROOMS[id].path} aria-label={ARIA[id]} className={`building ${hot ? "hot" : ""}`} style={placeIn(b.hit, SCENE_BOX)} onClick={(e) => onWalk(id, e)}>
      <BoilImage img={b.shadow} frame={b.hit} className="shadow" />
      <div className="lift">
        <BoilImage img={b.art} frame={b.hit} priority />
        <BoilImage img={b.lit} frame={b.hit} className="lit" />
        {b.labels.map((l) => <Label key={l.text} l={l} hit={b.hit} />)}
        <BuildingSprites id={id} hit={b.hit} />
      </div>
    </Link>
  );
}
