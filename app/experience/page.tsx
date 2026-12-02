import type { Metadata } from "next";
import { CURRENT_JOB, PAST_ROLES } from "@/app/data/experience";
import { ROOMS } from "@/app/data/rooms";
import { RoomShell } from "@/components/room/RoomShell";
import { Chips, Note, Paper, Signboard } from "@/components/room/parts";

export const metadata: Metadata = { title: ROOMS.experience.label, description: ROOMS.experience.description };

const NOTE_COLORS = ["#ffd9d4", "#e4d6ff", "#fff6ea"];
const NOTE_TILTS = [-1.5, 1.2, -0.8];

export default function ExperienceRoom() {
  return (
    <RoomShell id="experience">
      <Signboard>Experience</Signboard>
      <Paper>
        <div className="row">
          <h2 className="paper-title">
            {CURRENT_JOB.title} · {CURRENT_JOB.company}
          </h2>
          <span className="now">Now ✦</span>
        </div>
        <p className="date">{CURRENT_JOB.period}</p>
        {CURRENT_JOB.subProjects.map((s) => (
          <div key={s.title} className="sub">
            <h3>{s.title}</h3>
            <ul>
              {s.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <Chips items={s.tools} />
          </div>
        ))}
      </Paper>
      <h2 className="shelf-title">Before that</h2>
      <div className="notes">
        {PAST_ROLES.map((r, i) => (
          <Note key={r.company} color={NOTE_COLORS[i % 3]} tilt={NOTE_TILTS[i % 3]}>
            <span className="date">{r.period}</span>
            <h3>{r.title}</h3>
            <p className="note-org">{r.company}</p>
            <ul>
              {r.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </Note>
        ))}
      </div>
    </RoomShell>
  );
}
