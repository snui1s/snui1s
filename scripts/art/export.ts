/**
 * bun run art
 * Renders the city and rooms (3 boil frames each) to cropped WebP layers in public/art/
 * and writes app/data/art-manifest.ts. Output is deterministic; commit it.
 */
import { mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";
import { ROOM_ORDER } from "@/app/data/rooms";
import type { ArtImage, ArtLabel, ArtLayerId, ArtManifest, RoomId } from "@/app/data/types";
import { buildCity, SCENE, type CityArt, type LayerId, type Piece } from "./city";
import { buildRoom } from "./room";
import { buildPaintings } from "./painting";

const OUT = "public/art";
const SEEDS = [1, 2, 3] as const;
const BUDGET = 1.5 * 1024 * 1024;
const DEPTHS: [LayerId, number][] = [["sky", 0], ["mountains", 0.08], ["far", 0.25], ["islands", 0.45], ["street", 0.7], ["front", 1.3]];

interface Options { boilLayers: Set<string> | "all"; scale2x: number }

async function render(svg: string, scale: number, file: string): Promise<number> {
  const png = new Resvg(svg, { fitTo: { mode: "zoom", value: scale }, font: { loadSystemFonts: true } }).render().asPng();
  mkdirSync(dirname(file), { recursive: true });
  await sharp(png).webp({ quality: 82, effort: 6 }).toFile(file);
  return statSync(file).size;
}

/** Render the three frames of one piece. Pieces that don't boil repeat frame 1. */
async function exportPiece(frames: Piece[], dir: string, boils: boolean, scale2x: number): Promise<ArtImage> {
  const base = frames[0];
  const paths = SEEDS.map((s) => `/art/${dir}/${base.name}-${boils ? s : 1}`);
  let bytes2x = 0;
  for (let i = 0; i < (boils ? 3 : 1); i++) {
    await render(frames[i].svg, 1, `public${paths[i]}.webp`);
    const b = await render(frames[i].svg, scale2x, `public${paths[i]}@2x.webp`);
    if (i === 0) bytes2x = b;
  }
  const img: ArtImage = {
    name: base.name, x: base.box.x, y: base.box.y, w: base.box.w, h: base.box.h,
    frames: paths.map((p) => `${p}.webp`) as ArtImage["frames"],
    frames2x: paths.map((p) => `${p}@2x.webp`) as ArtImage["frames2x"],
    bytes2x,
  };
  if (base.anim) img.anim = base.anim;
  return img;
}

async function exportAll(cities: CityArt[], opts: Options): Promise<ArtManifest> {
  rmSync(OUT, { recursive: true, force: true });
  const boils = (layer: string) => opts.boilLayers === "all" || opts.boilLayers.has(layer);
  const layers: ArtManifest["layers"] = [];
  for (const [id, depth] of DEPTHS) {
    const images: ArtImage[] = [];
    for (let k = 0; k < cities[0].layers[id].length; k++) images.push(await exportPiece(cities.map((c) => c.layers[id][k]), `city/${id}`, boils(id), opts.scale2x));
    layers.push({ id: id as ArtLayerId, depth, images });
  }
  const buildings = {} as ArtManifest["buildings"];
  for (const id of ROOM_ORDER) {
    const b = cities.map((c) => c.buildings[id]);
    buildings[id] = {
      art: await exportPiece(b.map((x) => x.art), "city/street", boils("street"), opts.scale2x),
      lit: await exportPiece([b[0].lit], "city/street", false, opts.scale2x),
      shadow: await exportPiece([b[0].shadow], "city/street", false, opts.scale2x),
      hit: b[0].hit,
      door: b[0].door,
      labels: b[0].labels as ArtLabel[],
    };
  }
  const rooms = {} as Record<RoomId, ArtImage>;
  for (const id of ROOM_ORDER) rooms[id] = await exportPiece(SEEDS.map((s) => buildRoom(id, s)), "rooms", opts.boilLayers === "all", opts.scale2x);
  const sets = SEEDS.map((s) => buildPaintings(s));
  const paintings: ArtImage[] = [];
  for (let k = 0; k < sets[0].length; k++) paintings.push(await exportPiece(sets.map((set) => set[k]), "paintings", opts.boilLayers === "all", opts.scale2x));
  return { scene: { width: SCENE.width, height: SCENE.height }, layers, buildings, rooms, paintings };
}

const cityBudget = (m: ArtManifest) =>
  [...m.layers.flatMap((l) => l.images), ...Object.values(m.buildings).flatMap((b) => [b.art, b.lit, b.shadow])].reduce((s, i) => s + i.bytes2x, 0);

/** One flat SVG of the whole city (frame 1) for the social preview card. */
async function exportOg(city: CityArt) {
  const nest = (p: Piece) => p.svg.replace("<svg ", `<svg x="${p.box.x}" y="${p.box.y}" `);
  const parts = [
    ...DEPTHS.flatMap(([id]) => city.layers[id].map(nest)),
    ...ROOM_ORDER.flatMap((id) => [nest(city.buildings[id].shadow), nest(city.buildings[id].art)]),
  ];
  const labels = ROOM_ORDER.flatMap((id) => city.buildings[id].labels)
    .filter((l) => !l.vertical)
    .map((l) => `<text x="${l.x}" y="${l.y + l.size * 0.36}" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="800" font-size="${l.size}" fill="${l.color}" letter-spacing="${l.spacing}">${l.text}</text>`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 60 1600 840" width="1200" height="630">
<defs><linearGradient id="og-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d0748"/><stop offset=".42" stop-color="#4502ab"/><stop offset=".74" stop-color="#8b5fe8"/><stop offset="1" stop-color="#cdb6ff"/></linearGradient></defs>
<rect x="0" y="0" width="1600" height="900" fill="url(#og-sky)"/>${parts.join("")}${labels.join("")}</svg>`;
  const png = new Resvg(svg, { font: { loadSystemFonts: true } }).render().asPng();
  writeFileSync(`${OUT}/og.png`, await sharp(png).png({ compressionLevel: 9 }).toBuffer());
}

function writeManifest(m: ArtManifest) {
  const body = `// GENERATED by bun run art — do not edit\nimport type { ArtManifest } from "./types";\n\nexport const ART: ArtManifest = ${JSON.stringify(m, null, 2)};\n`;
  writeFileSync("app/data/art-manifest.ts", body);
}

async function main() {
  const cities = SEEDS.map((s) => buildCity(s));
  const attempts: [string, Options][] = [
    ["all layers boil, 2x", { boilLayers: "all", scale2x: 2 }],
    ["street+front boil, 2x", { boilLayers: new Set(["street", "front"]), scale2x: 2 }],
    ["street+front boil, 1.5x", { boilLayers: new Set(["street", "front"]), scale2x: 1.5 }],
  ];
  let manifest: ArtManifest | null = null;
  for (const [label, opts] of attempts) {
    manifest = await exportAll(cities, opts);
    const kb = Math.round(cityBudget(manifest) / 1024);
    console.log(`${label}: first-load city images ${kb} KB`);
    if (cityBudget(manifest) <= BUDGET) break;
  }
  await exportOg(cities[0]);
  writeManifest(manifest!);
  console.log("wrote app/data/art-manifest.ts and public/art/");
}

await main();
