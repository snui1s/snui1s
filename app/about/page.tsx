import type { Metadata } from "next";
import Image from "next/image";
import { PROFILE } from "@/app/data/profile";
import { ROOMS } from "@/app/data/rooms";
import { RoomShell } from "@/components/room/RoomShell";
import { Note, Paper, Signboard } from "@/components/room/parts";

export const metadata: Metadata = { title: ROOMS.about.label, description: ROOMS.about.description };

export default function AboutRoom() {
  return (
    <RoomShell id="about">
      <Signboard>About</Signboard>
      <div className="about-grid">
        <figure className="photo-frame">
          <Image src={PROFILE.photo} alt={PROFILE.name} width={1024} height={1536} sizes="(min-width: 860px) 320px, 70vw" priority />
        </figure>
        <Paper>
          <p className="quote">
            {PROFILE.quote.before}
            <em>{PROFILE.quote.emphasis}</em>
          </p>
          <p className="lead">{PROFILE.bio}</p>
        </Paper>
      </div>
      <h2 className="shelf-title">Education</h2>
      <div className="notes">
        {PROFILE.education.map((e, i) => (
          <Note key={e.school} color={i ? "#ffd9d4" : "#e4d6ff"} tilt={i ? 1 : -1.2}>
            <span className="date">{e.period}</span>
            <h3>{e.school}</h3>
            <p>{e.detail}</p>
          </Note>
        ))}
      </div>
      <h2 className="shelf-title">Study projects</h2>
      <div className="notes">
        {PROFILE.studyProjects.map((s, i) => (
          <Note key={s.title} color="#fff6ea" tilt={[-0.6, 0.9, -1.1][i % 3]}>
            <span className="date">{s.period}</span>
            <h3>{s.title}</h3>
            <p>{s.detail}</p>
          </Note>
        ))}
      </div>
    </RoomShell>
  );
}
