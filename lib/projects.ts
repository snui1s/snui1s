import type { Project } from "@/app/data/types";

export function splitProjects(list: Project[], frames = 3): { featured: Project[]; shelf: Project[] } {
  const byOrder = [...list].sort((a, b) => a.order - b.order);
  const featured = byOrder.filter((p) => p.featured).slice(0, frames);
  const shelf = byOrder.filter((p) => !featured.includes(p));
  return { featured, shelf };
}

export function primaryLink(p: Project): { href: string; label: "Visit site" | "Download" | "View code" } {
  if (p.links.live) return { href: p.links.live, label: "Visit site" };
  if (p.links.download) return { href: p.links.download, label: "Download" };
  if (p.links.repo) return { href: p.links.repo, label: "View code" };
  throw new Error(`Project "${p.slug}" has no link`);
}

export function codeLink(p: Project): string | null {
  return p.links.repo && primaryLink(p).href !== p.links.repo ? p.links.repo : null;
}
