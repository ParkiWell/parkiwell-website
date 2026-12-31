// Turns the rendered artwork and the app's captures into the files the site
// serves, and writes the manifest that components read.
//
//   node scripts/pictures.mjs RENDERS_DIR SESSIONS_DIR
//
// RENDERS_DIR comes from scripts/art/render.py and SESSIONS_DIR from
// scripts/art/sessions.sh. The captures are in scripts/art/screens. Every
// filename carries a hash of its contents, so the files can be cached forever.
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const [renders, sessions] = process.argv.slice(2);
if (!sessions) {
  throw new Error("usage: node scripts/pictures.mjs RENDERS_DIR SESSIONS_DIR");
}
const SCREENS = path.join(process.cwd(), "scripts", "art", "screens");
const OUT = path.join(process.cwd(), "public", "art");
const MANIFEST = path.join(process.cwd(), "src", "lib", "pictures.ts");

// Renders, with the widths each one is needed at. Each has a light and a dark
// version.
const art = [
  { name: "hero-cloth", widths: [1200, 1800, 2400], quality: 42 },
  { name: "coach-cloth", widths: [1200, 1800], quality: 42 },
  { name: "closing-cloth", widths: [1200, 1800, 2400], quality: 44 },
  { name: "mark", widths: [450, 900], quality: 60 },
];

// Whole screens for the phones, as [name, capture]. Every one exists in both
// themes, except the exercise screen, which the app always shows in dark.
const levels = [1, 2, 3, 4, 5];
const screens = [
  ["home", "home"],
  ["home-saved", "home-saved"],
  ["home-taken", "home-taken"],
  ["home-taken-next", "home-next"],
  ["home-taken-saved", "home-taken-saved"],
  ["home-skipped", "home-skipped"],
  ["home-skipped-next", "home-skipped-next"],
  ["home-skipped-saved", "home-skipped-saved"],
  ["dose-sheet", "dose-sheet"],
  ["health", "health"],
  ["health-taken", "health-taken"],
  ["health-skipped", "health-skipped"],
  ["symptoms-due", "health-symptoms"],
  ["symptoms-due-saved", "health-symptoms-saved"],
  ["symptoms-done", "health-symptoms-dose"],
  ["symptoms-done-saved", "health-symptoms-taken"],
  ["log", "log-empty"],
  ...levels.map((level) => [`log-${level}`, `log-${level}`]),
  ["practice", "practice"],
  ["practice-history", "practice-history"],
  ["motion-coach", "motion-coach"],
  ["community", "community"],
  ["profile", "profile"],
  ...[1, 2, 3, 4].map((step) => [`text-${step}`, `size-${step}`]),
  ...[0, 1, 2, 3, 4].map((step) => [
    `text-${step}-contrast`,
    `size-${step}-contrast`,
  ]),
  ...[1, 2, 3].map((part) => [`report-${part}`, `report-${part}`]),
];

// Parts of a screen, as [x, y, width, height] in capture pixels. The two
// themes have the same layout. `radius` is the corner of a whole card in the
// app, so that the site can cut the same shape. `isPage` marks a part of a page
// that has no card around it.
const details = {
  today: { capture: "home-2", box: [12, 406, 1182, 1418], isPage: true },
  "first-medications": { capture: "first-medications", box: [12, 430, 1182, 1124], isPage: true },
  "first-symptoms": { capture: "first-symptoms", box: [12, 430, 1182, 1010], isPage: true },
  "first-speech": { capture: "first-speech", box: [12, 430, 1182, 1124], isPage: true },
  doses: { capture: "medication", box: [12, 1716, 1182, 716], isPage: true },
  medication: { capture: "medication-top", box: [12, 440, 1182, 2160], isPage: true },
  trend: { capture: "health-trends", box: [84, 1325, 1038, 1000] },
  entries: { capture: "health-symptoms-dose", box: [12, 1266, 1182, 780], isPage: true },
  calendar: { capture: "practice-history", box: [60, 716, 1086, 954], radius: 71 },
  ways: { capture: "practice", box: [12, 1312, 1182, 980], isPage: true },
  comparison: { capture: "report-2", box: [60, 723, 1086, 1690], radius: 71 },
  include: { capture: "summary-1", box: [60, 1092, 1086, 1004], radius: 71 },
  summary: { capture: "summary-2", box: [84, 674, 1038, 1258] },
  resources: { capture: "resources", box: [12, 352, 1182, 1486], isPage: true },
  // One row of the symptom history, for a severity other than the one in the
  // whole screen. The tops are repeated in src/content/screens.ts.
  ...Object.fromEntries(
    levels
      .filter((level) => level !== 2)
      .flatMap((level) => [
        [`entry-${level}-due`, { capture: `entry-${level}`, box: [0, 1716, 1206, 200] }],
        [`entry-${level}-done`, { capture: `entry-${level}-dose`, box: [0, 1404, 1206, 200] }],
      ]),
  ),
};

// Seconds into each recording at which its poster was taken.
const starts = {
  "arm-raises": 12.68,
  "elbow-bends": 9.6,
  "forward-reach": 11,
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
 * Encode one picture as AVIF at every width, and once as WebP for browsers
 * without AVIF.
 *
 * The hash covers the pixels and the settings, so a picture that has not
 * changed is found in the folder and not encoded again.
 */
async function encode(name, source, widths, quality) {
  const middle = widths[Math.floor((widths.length - 1) / 2)];
  const write = async (width, format) => {
    const resized = await source
      .clone()
      .resize({ width })
      .png({ compressionLevel: 1 })
      .toBuffer();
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
    return `/art/${file}`;
  };
  const [src, ...avif] = await Promise.all([
    write(middle, "webp"),
    ...widths.map((width) => write(width, "avif")),
  ]);
  return {
    avif: avif.map((file, index) => `${file} ${widths[index]}w`).join(", "),
    src,
  };
}

/** Encode the light and the dark version of a picture. */
async function themed(name, sourceOf, widths, quality) {
  const entry = {};
  for (const theme of ["light", "dark"]) {
    const source = await sourceOf(theme);
    const { width, height } = await source.metadata();
    Object.assign(entry, { width, height });
    entry[theme] = await encode(`${name}-${theme}`, source, widths, quality);
  }
  return entry;
}

for (const { name, widths, quality } of art) {
  manifest[name] = await themed(
    name,
    (theme) => sharp(path.join(renders, `${name}-${theme}.png`)),
    widths,
    quality,
  );
}

const capture = (name, theme) => path.join(SCREENS, `${name}-${theme}.webp`);

for (const [name, source] of screens) {
  manifest[`app-${name}`] = await themed(
    `app-${name}`,
    (theme) => sharp(capture(source, theme)),
    // The width of a phone on the page, at one, two, and three times.
    [390, 720, 1206],
    50,
  );
}

for (const [name, { capture: source, box, radius, isPage }] of Object.entries(
  details,
)) {
  const [left, top, width, height] = box;
  const entry = await themed(
    name,
    async (theme) =>
      sharp(
        await sharp(capture(source, theme))
          .extract({ left, top, width, height })
          .png()
          .toBuffer(),
      ),
    // The width on the page at one, two, and three times.
    [Math.round(width / 3), Math.round((width * 2) / 3), width],
    60,
  );
  if (isPage) entry.isPage = true;
  if (radius) {
    const part = (side) => `${((100 * radius) / side).toFixed(2)}%`;
    entry.radius = `${part(width)} / ${part(height)}`;
  }
  manifest[name] = entry;
}

// The exercise screen is dark in both themes, so these have one version: the
// camera picture with the guide's ring, and a prompt with the count.
for (const [name, file, top, height] of [
  ["live", path.join(sessions, "arm-raises.png"), 160, 1300],
  ["prompt", path.join(SCREENS, "exercise.webp"), 1490, 1080],
]) {
  const width = 1206;
  const part = await sharp(file)
    .extract({ left: 0, top, width, height })
    .png()
    .toBuffer();
  manifest[name] = {
    width,
    height,
    light: await encode(name, sharp(part), [402, 804, width], 56),
  };
}

const clips = {};
for (const [name, start] of Object.entries(starts)) {
  const poster = sharp(path.join(sessions, `${name}.png`));
  const { width, height } = await poster.metadata();
  clips[name] = {
    video: await save(
      name,
      "mp4",
      await readFile(path.join(sessions, `${name}.mp4`)),
    ),
    start,
    poster: {
      width,
      height,
      light: await encode(`${name}-poster`, poster, [390, 720, 1206], 50),
    },
  };
}

for (const file of await readdir(OUT)) {
  if (!written.has(file)) await rm(path.join(OUT, file));
}

await writeFile(
  MANIFEST,
  `// Generated by scripts/pictures.mjs. Do not edit by hand.

export type PictureFiles = { avif: string; src: string };

export type Picture = {
  width: number;
  height: number;
  /** The corners of the card in the picture, as a CSS value. */
  radius?: string;
  /** Whether it is a part of a page in the app, without a card around it. */
  isPage?: boolean;
  light: PictureFiles;
  /** Missing when the picture is the same in both themes. */
  dark?: PictureFiles;
};

export const pictures = ${JSON.stringify(manifest, null, 2)} satisfies Record<string, Picture>;

export const clips = ${JSON.stringify(clips, null, 2)} satisfies Record<
  string,
  { video: string; start: number; poster: Picture }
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
