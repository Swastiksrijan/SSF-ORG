/**
 * Recompresses the photographs the site actually references so pages ship less
 * image weight on mobile. Dimensions are only capped, never upscaled, and OG
 * share cards plus PNG graphics are left alone: social previews are checked for
 * exact bytes, and PNG logos/collages lose more than they gain.
 *
 * Run: node scripts/recompress-photos.mjs [--dry]
 */
import { readFile, stat, writeFile } from "node:fs/promises";
import { execSync } from "node:child_process";
import path from "node:path";
import sharp from "sharp";

const dry = process.argv.includes("--dry");
const root = path.resolve(import.meta.dirname, "..");
const MAX_WIDTH = 1600;
const MIN_BYTES = 120 * 1024;

const referenced = execSync(
  `grep -rhoE "/images/[A-Za-z0-9_./-]+\\.(webp|jpe?g)" src --include=*.jsx --include=*.js --include=*.json | sort -u`,
  { cwd: root, encoding: "utf8" },
)
  .trim()
  .split("\n")
  .filter(Boolean);

let saved = 0;
let touched = 0;

for (const rel of referenced) {
  if (rel.startsWith("/images/og/")) continue;
  const file = path.join(root, "public", rel);
  let before;
  try {
    before = (await stat(file)).size;
  } catch {
    continue;
  }
  if (before < MIN_BYTES) continue;

  const input = await readFile(file);
  const meta = await sharp(input).metadata();
  let pipeline = sharp(input).rotate();
  if (meta.width > MAX_WIDTH) pipeline = pipeline.resize({ width: MAX_WIDTH });
  const out = await (meta.format === "webp"
    ? pipeline.webp({ quality: 70, effort: 6 })
    : pipeline.jpeg({ quality: 76, mozjpeg: true, progressive: true })
  ).toBuffer();

  if (out.length > before * 0.85) continue;
  saved += before - out.length;
  touched += 1;
  console.log(`${(before / 1024).toFixed(0).padStart(5)}K → ${(out.length / 1024).toFixed(0).padStart(4)}K  ${rel}`);

  if (!dry) await writeFile(file, out);
}

console.log(`${dry ? "would touch" : "rewrote"} ${touched} files, ${(saved / 1048576).toFixed(1)} MB saved`);
