import type { RoomId } from "@/app/data/types";

const LEGACY: Record<string, RoomId> = {
  "#projects": "work",
  "#experience": "experience",
  "#about-me": "about",
  "#contact": "contact",
};

export function roomForHash(hash: string): RoomId | null {
  return LEGACY[hash] ?? null;
}
