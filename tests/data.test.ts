import { expect, test } from "bun:test";
import { PROJECTS } from "@/app/data/projects";
import { CURRENT_JOB } from "@/app/data/experience";
import { PROFILE } from "@/app/data/profile";
import { ROOMS, ROOM_ORDER } from "@/app/data/rooms";
import { primaryLink, splitProjects } from "@/lib/projects";

test("every project has a usable link", () => {
  for (const p of PROJECTS) expect(primaryLink(p).href).toMatch(/^https:\/\//);
});
test("project slugs are unique", () => {
  expect(new Set(PROJECTS.map((p) => p.slug)).size).toBe(PROJECTS.length);
});
test("at least 3 featured, all personal", () => {
  expect(PROJECTS.filter((p) => p.featured).length).toBeGreaterThanOrEqual(3);
  expect(PROJECTS.map((p) => p.title)).not.toContain("Pyxis");
});
test("starting featured set", () => {
  expect(splitProjects(PROJECTS).featured.map((p) => p.title)).toEqual(["Skrut AI", "Pawee ChatBot", "Kemii"]);
});
test("featured projects carry exhibit text: about, highlights, stack", () => {
  for (const p of splitProjects(PROJECTS).featured) {
    expect(p.about?.length).toBeGreaterThan(20);
    expect(p.highlights?.length).toBeGreaterThan(0);
    expect(p.stack?.length).toBeGreaterThan(0);
  }
});
test("open to work is off", () => {
  expect(PROFILE.openToWork).toBe(false);
});
test("AIT job is confirmed", () => {
  expect(CURRENT_JOB).toMatchObject({ title: "AI Engineer", company: "AIT", period: "2026 – Present" });
  expect(CURRENT_JOB.subProjects.map((s) => s.title)).toEqual(["Pyxis: Document Storage System", "Ticket Alert System", "Automation & Security"]);
});
test("Pyxis keeps the full tool list", () => {
  expect(CURRENT_JOB.subProjects[0].tools).toHaveLength(15);
});
test("rooms cover every id in order", () => {
  expect(ROOM_ORDER).toEqual(["work", "experience", "toolbox", "about", "contact"]);
  for (const id of ROOM_ORDER) expect(ROOMS[id].path).toBe(`/${id}`);
});
