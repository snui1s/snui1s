import type { Metadata } from "next";
import { PROJECTS } from "@/app/data/projects";
import { ROOMS } from "@/app/data/rooms";
import { RoomShell } from "@/components/room/RoomShell";
import { Frame, IndexCard, Signboard } from "@/components/room/parts";
import { splitProjects } from "@/lib/projects";

export const metadata: Metadata = { title: ROOMS.work.label, description: ROOMS.work.description };

const FRAME_COLORS = ["#4502ab", "#ff4b3e", "#8466dc"];
const FRAME_TILTS = [-2, 1.6, -1];
const CARD_TILTS = [-1.5, 1, -0.5, 1.8];

export default function WorkRoom() {
  const { featured, shelf } = splitProjects(PROJECTS);
  return (
    <RoomShell id="work">
      <Signboard>Work</Signboard>
      <p className="wall-text">Personal projects, mostly AI agents and tools that save someone time.</p>
      <div className="frames">
        {featured.map((p, i) => (
          <Frame key={p.slug} project={p} n={i + 1} color={FRAME_COLORS[i % 3]} tilt={FRAME_TILTS[i % 3]} />
        ))}
      </div>
      <h2 className="shelf-title">More on the shelf</h2>
      <div className="shelf">
        {shelf.map((p, i) => (
          <IndexCard key={p.slug} project={p} tilt={CARD_TILTS[i % 4]} />
        ))}
      </div>
    </RoomShell>
  );
}
