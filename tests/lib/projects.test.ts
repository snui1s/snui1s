import { expect, test } from "bun:test";
import type { Project } from "@/app/data/types";
import { codeLink, primaryLink, splitProjects } from "@/lib/projects";

const p = (o: Partial<Project>): Project => ({ slug: "x", title: "X", blurb: "", tags: [], links: {}, featured: false, order: 0, ...o });

test("extra featured projects overflow to the shelf, by order", () => {
  const list = [p({ slug: "d", featured: true, order: 4 }), p({ slug: "a", featured: true, order: 1 }), p({ slug: "b", featured: true, order: 2 }), p({ slug: "c", featured: true, order: 3 }), p({ slug: "e", order: 0 })];
  const { featured, shelf } = splitProjects(list);
  expect(featured.map((x) => x.slug)).toEqual(["a", "b", "c"]);
  expect(shelf.map((x) => x.slug)).toEqual(["e", "d"]);
});
test("live wins, then download, then repo", () => {
  expect(primaryLink(p({ links: { live: "https://l", repo: "https://r" } }))).toEqual({ href: "https://l", label: "Visit site" });
  expect(primaryLink(p({ links: { download: "https://d", repo: "https://r" } }))).toEqual({ href: "https://d", label: "Download" });
  expect(primaryLink(p({ links: { repo: "https://r" } }))).toEqual({ href: "https://r", label: "View code" });
});
test("code link only when primary is not the repo", () => {
  expect(codeLink(p({ links: { live: "https://l", repo: "https://r" } }))).toBe("https://r");
  expect(codeLink(p({ links: { repo: "https://r" } }))).toBeNull();
});
test("no link at all throws", () => {
  expect(() => primaryLink(p({}))).toThrow();
});
