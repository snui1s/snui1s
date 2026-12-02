import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

// Reads the production build: run the build first.
const page = (id: string) => readFileSync(`.next/server/app/${id}.html`, "utf8");

test("work: frames for featured, shelf for the rest", () => {
  const h = page("work");
  for (const t of ["Skrut AI", "Pawee ChatBot", "Kemii", "Raku", "Shiori", "CareerPath AI", "Candidate Scraper"]) expect(h).toContain(t);
  expect(h).toContain("Download");
  expect(h).toContain(">Code<");
});

test("experience: full AIT text and past roles", () => {
  const h = page("experience");
  for (const t of ["AI Engineer", "AIT", "Pyxis", "Ticket Alert System", "Automation &amp; Security", "Gotenberg", "CPF", "ThaiBev"]) expect(h).toContain(t);
});

test("toolbox lists all groups", () => {
  const h = page("toolbox");
  for (const g of ["Languages", "AI &amp; Data", "Web", "Data &amp; Infra", "Security &amp; Ops"]) expect(h).toContain(g);
});

test("about has photo and education", () => {
  const h = page("about");
  expect(h).toContain("profilepic2");
  expect(h).toContain("KMUTNB");
});

test("contact: no résumé, openToWork off copy", () => {
  const h = page("contact");
  expect(h).not.toContain("Résumé");
  expect(h).toContain("Say hi. Email is the fastest way to reach me.");
  expect(h).toContain("mailto:p.indulakshana@gmail.com");
});

test.each([["work", "Work"], ["experience", "Experience"], ["toolbox", "Toolbox"], ["about", "About"], ["contact", "Contact"]])("%s has its own Open Graph title (spec §5)", (id, label) => {
  expect(page(id)).toContain(`<meta property="og:title" content="${label} — Pawee Indulakshana"`);
});

test.each(["work", "experience", "toolbox", "about", "contact"])("%s has exit and place bar", (id) => {
  const h = page(id);
  expect(h).toContain("Back to the city");
  expect(h).toContain('aria-current="page"');
  expect(h).toMatch(/<h1[^>]*>/);
});
