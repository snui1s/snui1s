import type { Metadata } from "next";
import { ROOMS } from "@/app/data/rooms";
import type { RoomId } from "@/app/data/types";

/** Title, description and Open Graph for a room page (a page's openGraph replaces the layout's, so images repeat). */
export function roomMetadata(id: RoomId): Metadata {
  const { label, description } = ROOMS[id];
  return {
    title: label,
    description,
    openGraph: { title: `${label} — Pawee Indulakshana`, description, url: ROOMS[id].path, images: ["/art/og.png"], type: "website" },
  };
}
