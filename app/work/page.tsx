import type { Metadata } from "next";
import { roomMetadata } from "@/lib/metadata";
import { PROJECTS } from "@/app/data/projects";
import { RoomShell } from "@/components/room/RoomShell";
import { WorkScene } from "@/components/room/WorkScene";
import { splitProjects } from "@/lib/projects";

export const metadata: Metadata = roomMetadata("work");

export default function WorkRoom() {
  const { featured, shelf } = splitProjects(PROJECTS);
  return (
    <RoomShell id="work" layout="scene">
      <WorkScene featured={featured} shelf={shelf} />
    </RoomShell>
  );
}
