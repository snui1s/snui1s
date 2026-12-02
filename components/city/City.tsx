"use client";

import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ART } from "@/app/data/art-manifest";
import { PROFILE } from "@/app/data/profile";
import { ROOMS, ROOM_ORDER } from "@/app/data/rooms";
import type { RoomId } from "@/app/data/types";
import { roomForHash } from "@/lib/legacy-hash";
import { approach, createWalkGuard, DIVE_MS, doorOrigin, drift, layerOffset, motionPlan, once, takeRememberedRoom } from "@/lib/motion";
import { PlaceBar } from "../PlaceBar";
import { BoilImage } from "./BoilImage";
import { Building } from "./Building";
import { FrontSprites, SkySprites, StreetSprites } from "./Sprites";

const currentPlan = () => motionPlan(matchMedia("(prefers-reduced-motion: reduce)").matches, matchMedia("(hover: none)").matches);

export function City() {
  const router = useRouter();
  const worldRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const streetOffset = useRef({ x: 0, y: 0 });
  const guard = useRef(createWalkGuard());
  const takeBack = useRef(once(takeRememberedRoom));
  const [hot, setHot] = useState<RoomId | null>(null);
  const [washOn, setWashOn] = useState(false);

  /** The door's on-screen spot, including where parallax has moved the street right now. */
  const originFor = (id: RoomId) => {
    const stage = stageRef.current!;
    return doorOrigin(ART.buildings[id].door, ART.scene, { width: stage.clientWidth, height: stage.clientHeight }, streetOffset.current);
  };

  // Coming back from a room: start zoomed into its door, then zoom out. Old #anchors go to their room.
  useLayoutEffect(() => {
    const legacy = roomForHash(location.hash);
    if (legacy) {
      router.replace(ROOMS[legacy].path);
      return;
    }
    const back = takeBack.current();
    const zoom = zoomRef.current;
    if (!back || !zoom || !currentPlan().dive) return;
    zoom.style.transformOrigin = originFor(back);
    zoom.classList.add("no-transition", "stage-dive");
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => zoom.classList.remove("no-transition", "stage-dive"));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
      zoom.classList.remove("no-transition", "stage-dive");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Phones start in the middle of the street. Layers follow the pointer (or drift on touch).
  useEffect(() => {
    const world = worldRef.current!;
    world.scrollLeft = (world.scrollWidth - world.clientWidth) / 2;
    const start = world.scrollLeft;
    const plan = currentPlan();
    if (plan.parallax === "off") return;
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = (e.clientX / innerWidth) * 2 - 1;
      ty = (e.clientY / innerHeight) * 2 - 1;
    };
    const frame = (t: number) => {
      if (plan.parallax === "drift") ({ x: tx, y: ty } = drift(t));
      cx = approach(cx, tx);
      cy = approach(cy, ty);
      const sc = world.scrollLeft - start;
      ART.layers.forEach((layer, i) => {
        const o = layerOffset(layer.depth, { x: cx, y: cy }, sc);
        if (layer.id === "street") streetOffset.current = o;
        const el = layerRefs.current[i];
        if (el) el.style.transform = `translate3d(${o.x.toFixed(2)}px, ${o.y.toFixed(2)}px, 0)`;
      });
      raf = requestAnimationFrame(frame);
    };
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(frame);
    };
    addEventListener("pointermove", onMove);
    document.addEventListener("visibilitychange", onVisibility);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  /** Zoom into the building's door, wash to the room's wall colour, then go. */
  const walk = (id: RoomId, e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!currentPlan().dive) return;
    e.preventDefault();
    if (!guard.current()) return;
    document.documentElement.style.setProperty("--wall", ROOMS[id].wall);
    const zoom = zoomRef.current!;
    zoom.style.transformOrigin = originFor(id);
    zoom.classList.add("stage-dive");
    setWashOn(true);
    setTimeout(() => router.push(ROOMS[id].path), DIVE_MS);
  };

  return (
    <>
      <div className="world" ref={worldRef}>
        <div className="stage" ref={stageRef}>
          <div className="zoom" ref={zoomRef}>
          <div className="scene">
            {ART.layers.map((layer, i) => (
              <div key={layer.id} className="layer" ref={(el) => void (layerRefs.current[i] = el)}>
                {layer.images.map((img) => (
                  <BoilImage key={img.name} img={img} priority={layer.id === "street"} />
                ))}
                {layer.id === "mountains" && <SkySprites openToWork={PROFILE.openToWork} />}
                {layer.id === "street" && (
                  <>
                    {ROOM_ORDER.map((id) => (
                      <Building key={id} id={id} b={ART.buildings[id]} hot={hot === id} onWalk={walk} />
                    ))}
                    <StreetSprites />
                  </>
                )}
                {layer.id === "front" && <FrontSprites />}
              </div>
            ))}
          </div>
          </div>
        </div>
      </div>
      <header className="city-title">
        <h1>{PROFILE.name}</h1>
        <p>{PROFILE.roleLine}</p>
        <span className="hint">
          <i aria-hidden />
          Tap a building to walk in
        </span>
      </header>
      <PlaceBar onGo={walk} onHover={setHot} />
      <div className={`wash ${washOn ? "wash-on" : ""}`} aria-hidden />
    </>
  );
}
