export type RoomId = "work" | "experience" | "toolbox" | "about" | "contact";

export interface ProjectLinks {
  live?: string;
  repo?: string;
  download?: string;
}

export interface Project {
  slug: string;
  title: string;
  blurb: string;
  tags: string[];
  links: ProjectLinks;
  featured: boolean;
  order: number;
  /** Exhibit text, shown when a gallery frame is zoomed into (featured projects). */
  about?: string;
  highlights?: string[];
  stack?: string[];
}

export interface SubProject {
  title: string;
  bullets: string[];
  tools: string[];
}

export interface CurrentJob {
  title: string;
  company: string;
  period: string;
  subProjects: SubProject[];
}

export interface PastRole {
  title: string;
  company: string;
  period: string;
  bullets: string[];
}

export interface SkillGroup {
  name: string;
  items: string[];
}

export interface Education {
  school: string;
  period: string;
  detail: string;
}

export interface StudyProject {
  title: string;
  period: string;
  detail: string;
}

export interface Profile {
  name: string;
  roleLine: string;
  location: string;
  email: string;
  phone: string;
  github: string;
  openToWork: boolean;
  bio: string;
  quote: { before: string; emphasis: string };
  photo: string;
  education: Education[];
  studyProjects: StudyProject[];
}

export type ArtAnim = "drift" | "drift-slow" | "bob" | "bob-slow" | "bob-fast";
export type ArtLayerId = "sky" | "mountains" | "far" | "islands" | "street" | "front";

export interface ArtImage {
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  frames: [string, string, string];
  frames2x: [string, string, string];
  /** size of frame 1 at 2x, for the first-load budget */
  bytes2x: number;
  anim?: ArtAnim;
}

export interface ArtLabel {
  text: string;
  x: number;
  y: number;
  size: number;
  rotate: number;
  spacing: number;
  vertical?: boolean;
  color: string;
  font?: "display" | "sans";
}

export interface ArtBuilding {
  art: ArtImage;
  lit: ArtImage;
  shadow: ArtImage;
  hit: { x: number; y: number; w: number; h: number };
  door: { x: number; y: number };
  labels: ArtLabel[];
}

export interface ArtManifest {
  scene: { width: 1600; height: 900 };
  layers: { id: ArtLayerId; depth: number; images: ArtImage[] }[];
  buildings: Record<RoomId, ArtBuilding>;
  rooms: Record<RoomId, ArtImage>;
  /** Generic gallery paintings for the Work room, used in order by the featured frames. */
  paintings: ArtImage[];
}

export interface RoomMeta {
  id: RoomId;
  label: string;
  path: `/${RoomId}`;
  description: string;
  wall: string;
  stripe: string;
  rug: string;
}
