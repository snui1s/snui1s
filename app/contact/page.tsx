import type { Metadata } from "next";
import { PROFILE } from "@/app/data/profile";
import { ROOMS } from "@/app/data/rooms";
import { CopyEmail } from "@/components/room/CopyEmail";
import { RoomShell } from "@/components/room/RoomShell";
import { Postcard, Signboard } from "@/components/room/parts";
import { TipLink } from "@/components/room/TipLink";

export const metadata: Metadata = { title: ROOMS.contact.label, description: ROOMS.contact.description };

export default function ContactRoom() {
  const line = PROFILE.openToWork ? "Open to AI Engineer roles. Email is the fastest way to reach me." : "Say hi. Email is the fastest way to reach me.";
  return (
    <RoomShell id="contact">
      <Signboard>Contact</Signboard>
      <Postcard>
        <div>
          <p className="big">
            Let&apos;s
            <br />
            <span>talk!</span>
          </p>
          <p className="lead">{line}</p>
        </div>
        <div>
          <CopyEmail email={PROFILE.email} />
          <div className="socials">
            <TipLink href={PROFILE.github} label="GitHub" tip={PROFILE.github.replace("https://", "")} external />
            <TipLink href={`tel:${PROFILE.phone.replace(/-/g, "")}`} label="Phone" tip={PROFILE.phone} />
          </div>
          <p className="date where">{PROFILE.location}</p>
        </div>
      </Postcard>
    </RoomShell>
  );
}
