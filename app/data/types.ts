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

export interface RoomMeta {
  id: RoomId;
  label: string;
  path: `/${RoomId}`;
  description: string;
  wall: string;
  stripe: string;
  rug: string;
}
