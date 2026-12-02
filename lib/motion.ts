import { ROOM_ORDER } from "@/app/data/rooms";
import type { RoomId } from "@/app/data/types";

export const DIVE_MS = 700;
export const WASH_MS = 380;
const MEMORY_KEY = "city:lastRoom";

/** Parallax offset for a layer at `depth`, pointer in [-1, 1], scrollDelta in px (phones pan sideways). */
export function layerOffset(depth: number, pointer: { x: number; y: number }, scrollDelta: number): { x: number; y: number } {
  return { x: -pointer.x * depth * 34 + scrollDelta * (1 - depth) * 0.5, y: -pointer.y * depth * 16 };
}

export function approach(current: number, target: number, k = 0.06): number {
  return current + (target - current) * k;
}

/** Slow automatic sway for touch devices, which have no pointer to follow. */
export function drift(timeMs: number): { x: number; y: number } {
  return { x: Math.sin(timeMs / 4200) * 0.4, y: Math.cos(timeMs / 5300) * 0.25 };
}

export function motionPlan(reducedMotion: boolean, touch: boolean): { parallax: "pointer" | "drift" | "off"; boil: boolean; dive: boolean } {
  if (reducedMotion) return { parallax: "off", boil: false, dive: false };
  return { parallax: touch ? "drift" : "pointer", boil: true, dive: true };
}

/** Lets exactly one walk-in start; later clicks during the zoom are ignored. */
export function createWalkGuard(): () => boolean {
  let used = false;
  return () => {
    if (used) return false;
    used = true;
    return true;
  };
}

/** Scale and offset of the 1600×900 scene drawn to cover the stage, anchored to the bottom. */
export function coverFit(scene: { width: number; height: number }, stage: { width: number; height: number }) {
  const scale = Math.max(stage.width / scene.width, stage.height / scene.height);
  return { scale, offsetX: (stage.width - scene.width * scale) / 2, offsetY: stage.height - scene.height * scale };
}

/** Where the door is on the stage, in px. `layer` is the street layer's current parallax offset. */
export function doorOrigin(
  door: { x: number; y: number },
  scene: { width: number; height: number },
  stage: { width: number; height: number },
  layer: { x: number; y: number } = { x: 0, y: 0 },
): string {
  const { scale, offsetX, offsetY } = coverFit(scene, stage);
  return `${(door.x * scale + offsetX + layer.x).toFixed(1)}px ${(door.y * scale + offsetY + layer.y).toFixed(1)}px`;
}

/** Run fn once and replay its result (effects run twice under React StrictMode). */
export function once<T>(fn: () => T): () => T {
  let done = false;
  let value: T;
  return () => {
    if (!done) {
      value = fn();
      done = true;
    }
    return value;
  };
}

const session = (): Storage | undefined => {
  try {
    return globalThis.sessionStorage;
  } catch {
    return undefined;
  }
};

export function rememberRoom(id: RoomId, storage: Pick<Storage, "setItem"> | undefined = session()): void {
  try {
    storage?.setItem(MEMORY_KEY, id);
  } catch {
    /* storage blocked: the return zoom is simply skipped */
  }
}

export function takeRememberedRoom(storage: Pick<Storage, "getItem" | "removeItem"> | undefined = session()): RoomId | null {
  try {
    const v = storage?.getItem(MEMORY_KEY) ?? null;
    storage?.removeItem(MEMORY_KEY);
    return v && (ROOM_ORDER as string[]).includes(v) ? (v as RoomId) : null;
  } catch {
    return null;
  }
}
