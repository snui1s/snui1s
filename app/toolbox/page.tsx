import type { Metadata } from "next";
import { ROOMS } from "@/app/data/rooms";
import { SKILLS } from "@/app/data/skills";
import { RoomShell } from "@/components/room/RoomShell";
import { Paper, Signboard } from "@/components/room/parts";

export const metadata: Metadata = { title: ROOMS.toolbox.label, description: ROOMS.toolbox.description };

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
