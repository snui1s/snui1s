import type { RoomId, RoomMeta } from "./types";

export const ROOM_ORDER: RoomId[] = ["work", "experience", "toolbox", "about", "contact"];

export const ROOMS: Record<RoomId, RoomMeta> = {
  work: { id: "work", label: "Work", path: "/work", description: "Personal projects by Pawee Indulakshana: AI agents and tools that save someone time.", wall: "#efe7ff", stripe: "#e3d6ff", rug: "#f0a093" },
  experience: { id: "experience", label: "Experience", path: "/experience", description: "Where Pawee Indulakshana works: AI Engineer at AIT, and earlier roles.", wall: "#e7dcff", stripe: "#dacbff", rug: "#cbb6ff" },
  toolbox: { id: "toolbox", label: "Toolbox", path: "/toolbox", description: "Languages, AI libraries, web and infrastructure tools Pawee Indulakshana uses.", wall: "#dccdff", stripe: "#cdbbff", rug: "#f0a093" },
  about: { id: "about", label: "About", path: "/about", description: "About Pawee Indulakshana: background, education and study projects.", wall: "#f5efff", stripe: "#ebe1ff", rug: "#cbb6ff" },
  contact: { id: "contact", label: "Contact", path: "/contact", description: "How to reach Pawee Indulakshana: email, phone and GitHub.", wall: "#ffe6e1", stripe: "#ffd6cf", rug: "#cbb6ff" },
};
