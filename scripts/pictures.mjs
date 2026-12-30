// Turns the rendered artwork and the app's captures into the files the site
// serves, and writes the manifest that components read.
//
//   node scripts/pictures.mjs RENDERS_DIR CLIPS_DIR
//
// RENDERS_DIR comes from scripts/art/render.py and CLIPS_DIR from
// scripts/art/instructor.py. The captures are in scripts/art/screens. Every
// filename carries a hash of its contents, so the files can be cached forever.
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const [renders, coach] = process.argv.slice(2);
if (!coach) {
  throw new Error("usage: node scripts/pictures.mjs RENDERS_DIR CLIPS_DIR");
}
const SCREENS = path.join(process.cwd(), "scripts", "art", "screens");
const OUT = path.join(process.cwd(), "public", "art");
const MANIFEST = path.join(process.cwd(), "src", "lib", "pictures.ts");

// Renders, with the widths each one is needed at. A themed picture has a light
// and a dark file.
const art = [
  { name: "hero-cloth", widths: [1200, 1800, 2400], themed: true, quality: 42 },
  { name: "hero-phone", widths: [1200, 1800, 2400], themed: true, quality: 48 },
  { name: "hero-small", widths: [800, 1200], themed: true, quality: 43 },
  { name: "night", widths: [1200, 1700, 2400], quality: 38 },
  { name: "coach-phones", widths: [900, 1300, 1800], quality: 50 },
  { name: "closing", widths: [1200, 1800, 2400], quality: 46 },
  { name: "symptoms", widths: [800, 1200], themed: true, quality: 46 },
  { name: "medications", widths: [800, 1200], themed: true, quality: 46 },
  { name: "practice", widths: [800, 1200], themed: true, quality: 46 },
  { name: "coach", widths: [800, 1200], themed: true, quality: 46 },
];

// Parts of a screen, as [x, y, width, height] in capture pixels. `themed`
// captures have a light and a dark file with the same layout. `radius` is the
// corner of a whole card in the app, so that the site can cut the same shape.
const details = {
  dose: {
    capture: "home",
    themed: true,
    box: [60, 450, 1086, 801],
    radius: 82,
  },
  today: { capture: "home-today", themed: true, box: [12, 392, 1182, 1092] },
  week: {
    capture: "home-today",
    themed: true,
    box: [60, 1688, 1086, 422],
    radius: 71,
  },
  doses: { capture: "medication", themed: true, box: [12, 1682, 1182, 736] },
  severity: {
    capture: "log-symptom",
    themed: true,
    box: { light: [4, 757, 772, 378], dark: [4, 995, 772, 378] },
  },
  calendar: {
    capture: "practice-history",
    themed: true,
    box: [60, 716, 1086, 1049],
    radius: 71,
  },
  summary: { capture: "summary", themed: true, box: [84, 674, 1038, 1610] },
  "text-large": {
    capture: "home-large-text",
    themed: true,
    box: [60, 450, 1086, 1680],
    radius: 82,
  },
  contrast: {
    capture: "home-contrast",
    themed: true,
    box: [12, 1272, 1182, 390],
  },
  prompt: { capture: "feedback", box: [12, 540, 756, 890] },
  repetitions: {
    capture: "repetitions",
    themed: true,
    box: [36, 308, 708, 1278],
    radius: 47,
  },
};

await mkdir(OUT, { recursive: true });
const existing = await readdir(OUT);
const written = new Set();
const manifest = {};

async function save(name, extension, buffer) {
  const hash = createHash("sha256").update(buffer).digest("hex").slice(0, 8);
  const file = `${name}-${hash}.${extension}`;
  await writeFile(path.join(OUT, file), buffer);
  written.add(file);
  return `/art/${file}`;
}

/**
 * Encode one picture at every width, in both formats.
 *
 * The hash covers the pixels and the settings, so a picture that has not
 * changed is found in the folder and not encoded again.
 */
async function encode(name, source, widths, quality) {
  const files = { avif: [], webp: [] };
  for (const width of widths) {
    const resized = await source
      .clone()
      .resize({ width })
      .png({ compressionLevel: 1 })
      .toBuffer();
    for (const format of ["avif", "webp"]) {
      const options = {
        quality: format === "avif" ? quality : quality + 20,
        effort: 5,
      };
      const hash = createHash("sha256")
        .update(resized)
        .update(JSON.stringify(options))
        .digest("hex")
        .slice(0, 8);
      const file = `${name}-${width}-${hash}.${format}`;
      if (!existing.includes(file)) {
        await writeFile(
          path.join(OUT, file),
          await sharp(resized)[format](options).toBuffer(),
        );
      }
      written.add(file);
      files[format].push([`/art/${file}`, width]);
    }
  }
  const set = (list) =>
    list.map(([file, width]) => `${file} ${width}w`).join(", ");
  return {
    avif: set(files.avif),
    webp: set(files.webp),
    src: files.webp[0][0],
  };
}

for (const { name, widths, themed, quality } of art) {
  const entry = {};
  for (const theme of themed ? ["light", "dark"] : ["light"]) {
    const file = path.join(renders, `${name}${themed ? `-${theme}` : ""}.png`);
    const source = sharp(file);
    const { width, height } = await source.metadata();
    Object.assign(entry, { width, height });
    entry[theme] = await encode(
      themed ? `${name}-${theme}` : name,
      source,
      widths,
      quality,
    );
  }
  manifest[name] = entry;
}

for (const [name, { capture, themed, box, radius }] of Object.entries(
  details,
)) {
  const entry = {};
  for (const theme of themed ? ["light", "dark"] : ["light"]) {
    const file = path.join(
      SCREENS,
      `${capture}${themed ? `-${theme}` : ""}.webp`,
    );
    const [left, top, width, height] = Array.isArray(box) ? box : box[theme];
    const source = sharp(
      await sharp(file).extract({ left, top, width, height }).png().toBuffer(),
    );
    Object.assign(entry, { width, height });
    if (radius) {
      const part = (side) => `${((100 * radius) / side).toFixed(2)}%`;
      entry.radius = `${part(width)} / ${part(height)}`;
    }
    const widths = [Math.min(480, Math.round(width * 0.6)), width];
    entry[theme] = await encode(
      themed ? `${name}-${theme}` : name,
      source,
      widths,
      62,
    );
  }
  manifest[name] = entry;
}

async function poseOf(name) {
  const track = JSON.parse(
    await readFile(path.join(coach, `${name}.json`), "utf8"),
  );
  return track.points[track.poster];
}

const clips = {};
for (const name of ["arm-raise", "elbow-bends", "sit-to-stand"]) {
  const poster = sharp(path.join(coach, `${name}.png`));
  const { width, height } = await poster.metadata();
  clips[name] = {
    video: await save(
      name,
      "mp4",
      await readFile(path.join(coach, `${name}.mp4`)),
    ),
    track: await save(
      name,
      "json",
      await readFile(path.join(coach, `${name}.json`)),
    ),
    // Where the body is in the poster, so the tracking shows before any script runs.
    pose: await poseOf(name),
    poster: {
      width,
      height,
      light: await encode(`${name}-poster`, poster, [560, 864], 52),
    },
  };
}

for (const file of await readdir(OUT)) {
  if (!written.has(file)) await rm(path.join(OUT, file));
}

await writeFile(
  MANIFEST,
  `// Generated by scripts/pictures.mjs. Do not edit by hand.

export type PictureFiles = { avif: string; webp: string; src: string };

export type Picture = {
  width: number;
  height: number;
  /** The corners of the card in the picture, as a CSS value. */
  radius?: string;
  light: PictureFiles;
  /** Missing when the picture is the same in both themes. */
  dark?: PictureFiles;
};

export const pictures = ${JSON.stringify(manifest, null, 2)} satisfies Record<string, Picture>;

export const clips = ${JSON.stringify(clips, null, 2)} satisfies Record<
  string,
  { video: string; track: string; pose: number[]; poster: Picture }
>;
`,
);

let total = 0;
for (const file of [...written].sort()) {
  const { length } = await readFile(path.join(OUT, file));
  total += length;
  if (file.endsWith(".avif") || !/\.webp$/.test(file))
    console.log(file.padEnd(44), (length / 1024).toFixed(0).padStart(5), "kB");
}
console.log(`${written.size} files, ${(total / 1024 / 1024).toFixed(1)} MB`);
