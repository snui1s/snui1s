import type { Metadata } from "next";
import { roomMetadata } from "@/lib/metadata";
import { SKILLS } from "@/app/data/skills";
import { RoomShell } from "@/components/room/RoomShell";
import { Paper, Signboard } from "@/components/room/parts";

export const metadata: Metadata = roomMetadata("toolbox");

export default function ToolboxRoom() {
  return (
    <RoomShell id="toolbox">
      <Signboard>Toolbox</Signboard>
      <Paper>
        <div className="groups">
          {SKILLS.map((g) => (
            <div key={g.name}>
              <h2>{g.name}</h2>
              <ul>
                {g.items.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Paper>
    </RoomShell>
  );
}
