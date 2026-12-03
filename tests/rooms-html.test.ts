import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

// Reads the production build: run the build first.
const page = (id: string) => readFileSync(`.next/server/app/${id}.html`, "utf8");

test("work: gallery frames open exhibits by #slug, without JS too", () => {
  const h = page("work");
  for (const slug of ["skrut-ai", "pawee-chatbot", "kemii"]) {
    expect(h).toMatch(new RegExp(`<a[^>]*class="gallery-frame[^"]*"[^>]*href="#${slug}"|<a[^>]*href="#${slug}"[^>]*class="gallery-frame`));
    expect(h).toMatch(new RegExp(`<section[^>]*id="${slug}"[^>]*class="exhibit|<section[^>]*class="exhibit[^"]*"[^>]*id="${slug}"`));
  }
  expect(h).toContain("Built with");
  expect(h).toContain("Back to the gallery");
  expect(h).toMatch(/\/art\/paintings\/painting-1(@2x)?\.webp|\/art\/paintings\/painting-1-1/);
});

test("work: everything hangs in one fixed scene, not a scrolling column", () => {
  const h = page("work");
  expect(h).toContain('class="room-scene-box"');
  expect(h).not.toContain('class="room-content"');
  expect(h).toMatch(/class="scene-sign"/);
});

test("work: a tall bookcase with at least 3 shelves", () => {
  expect(page("work").match(/class="shelf-row/g)?.length).toBeGreaterThanOrEqual(3);
});

test("work: other projects are books on a shelf", () => {
  const h = page("work");
  expect(h.match(/class="book[ "]/g)?.length).toBe(4);
});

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
