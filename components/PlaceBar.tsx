"use client";

import Link from "next/link";
import { ROOMS, ROOM_ORDER } from "@/app/data/rooms";
import type { RoomId } from "@/app/data/types";

export function PlaceBar({
  current,
  onGo,
  onHover,
}: {
  current?: RoomId;
  onGo?: (id: RoomId, e: React.MouseEvent<HTMLAnchorElement>) => void;
  onHover?: (id: RoomId | null) => void;
}) {
  return (
    <nav className="place-bar" aria-label="Places in the city">
      {ROOM_ORDER.map((id) => (
        <Link
          key={id}
          href={ROOMS[id].path}
          aria-current={current === id ? "page" : undefined}
          onClick={(e) => onGo?.(id, e)}
          onPointerEnter={() => onHover?.(id)}
          onPointerLeave={() => onHover?.(null)}
          onFocus={() => onHover?.(id)}
          onBlur={() => onHover?.(null)}
        >
          <b aria-hidden />
          {ROOMS[id].label}
        </Link>
      ))}
    </nav>
  );
}
