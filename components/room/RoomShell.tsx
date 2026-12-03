"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ART } from "@/app/data/art-manifest";
import { ROOMS } from "@/app/data/rooms";
import type { RoomId } from "@/app/data/types";
import { rememberRoom, WASH_MS } from "@/lib/motion";
import { BoilImage } from "../city/BoilImage";
import { PlaceBar } from "../PlaceBar";

const plainClick = (e: React.MouseEvent) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The inside of a building: its drawn room, a way back out, and the place bar to hop to another room. */
export function RoomShell({ id, layout = "column", children }: { id: RoomId; layout?: "column" | "scene"; children: React.ReactNode }) {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const [washing, setWashing] = useState(false);
  const stageRef = useRef<HTMLElement>(null);

  // The city reads this to zoom back out of this building's door.
  useEffect(() => {
    rememberRoom(id);
    document.documentElement.style.setProperty("--wall", ROOMS[id].wall);
  }, [id]);

  // On narrow screens the scene is wider than the window: start in the middle, pan sideways.
  useEffect(() => {
    const s = stageRef.current;
    if (s) s.scrollLeft = (s.scrollWidth - s.clientWidth) / 2;
  }, []);

  const leave = useCallback(() => {
    if (reducedMotion()) return router.push("/");
    setLeaving(true);
    setTimeout(() => router.push("/"), 220);
  }, [router]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") leave();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [leave]);

  /** Room to room: wash to the next room's wall colour, skipping the city. */
  const goRoom = (to: RoomId, e: React.MouseEvent<HTMLAnchorElement>) => {
    if (to === id || !plainClick(e) || reducedMotion()) return;
    e.preventDefault();
    document.documentElement.style.setProperty("--wall", ROOMS[to].wall);
    setWashing(true);
    setTimeout(() => router.push(ROOMS[to].path), WASH_MS);
  };

  const scene = layout === "scene";
  return (
    <div className={`room ${scene ? "room-scene-layout" : ""} ${leaving ? "room-leave" : ""}`}>
      {scene ? (
        /* the room is one fixed picture; children hang on it in 1600×900 scene units */
        <main className="scene-stage" ref={stageRef}>
          <div className="scene-zoom">
            <div className="room-scene-box">
              <BoilImage img={ART.rooms[id]} priority />
              {children}
            </div>
          </div>
        </main>
      ) : (
        <div className="room-bg" aria-hidden>
          <div className="room-scene">
            <BoilImage img={ART.rooms[id]} priority />
          </div>
        </div>
      )}
      <Link
        href="/"
        className="exit"
        onClick={(e) => {
          if (!plainClick(e)) return;
          e.preventDefault();
          leave();
        }}
      >
        <span aria-hidden>←</span> Back to the city
      </Link>
      {!scene && <main className="room-content">{children}</main>}
      <PlaceBar current={id} onGo={goRoom} />
      <div className={`wash ${washing ? "wash-now" : ""}`} aria-hidden />
    </div>
  );
}
