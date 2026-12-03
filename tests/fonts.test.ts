import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

test("Baloo 2 for headings, Nunito for body (Pawee's pick)", () => {
  const layout = readFileSync("app/layout.tsx", "utf8");
  expect(layout).toMatch(/Baloo_2\(\{ variable: "--font-display"/);
  expect(layout).toMatch(/Nunito\(\{ variable: "--font-sans"/);
  expect(layout).not.toMatch(/Bricolage|Inter\(/);
});
