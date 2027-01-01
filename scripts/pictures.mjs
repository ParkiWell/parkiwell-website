// Turns the rendered artwork and the app's captures into the files the site
// serves, and writes the manifest that components read.
//
//   node scripts/pictures.mjs RENDERS_DIR SESSION_DIR
//
// RENDERS_DIR comes from scripts/art/render.py and SESSION_DIR from
// scripts/art/session.sh. The captures are in scripts/art/screens. Every
// filename carries a hash of its contents, so the files can be cached forever.
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const [renders, session] = process.argv.slice(2);
if (!session) {
  throw new Error("usage: node scripts/pictures.mjs RENDERS_DIR SESSION_DIR");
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

// Whole screens for the phones. Each has the name of its capture.
const levels = [1, 2, 3, 4, 5];
const screens = [
  "home",
  "home-saved",
  "home-taken",
  "home-taken-next",
  "home-taken-saved",
  "home-skipped",
  "home-skipped-next",
  "home-skipped-saved",
  "dose-sheet",
  "health-sheet",
  "health",
  "health-taken",
  "health-skipped",
  "symptoms-due",
  "symptoms-due-saved",
  "symptoms-done",
  "symptoms-done-saved",
  "log",
  "log-unrated",
  ...levels.map((level) => `log-${level}`),
  ...levels.map((level) => `rate-${level}`),
  "practice",
  "practice-history",
  "motion-coach",
  "exercise",
  "community",
  "profile",
  ...[1, 2, 3, 4].map((step) => `text-${step}`),
  ...[0, 1, 2, 3, 4].map((step) => `text-${step}-contrast`),
];

// Parts of a screen, as [x, y, width, height] in capture pixels. The two
// themes have the same layout. `radius` is the corner of a whole card in the
// app, so that the site can cut the same shape. `isPage` marks a part of a page
// that has no card around it.
const details = {
  today: { capture: "home-day", box: [12, 236, 1182, 1690], isPage: true },
  "day-doses": {
    capture: "health-list",
    box: [12, 570, 1182, 1600],
    isPage: true,
  },
  // The top of Home for each focus.
  ...Object.fromEntries(
    ["medications", "symptoms", "movement", "speech"].map((focus) => [
      `focus-${focus}`,
      {
        capture: `focus-home-${focus}`,
        box: [12, 340, 1182, 1500],
        isPage: true,
      },
    ]),
  ),
  // Medications: the form, the ways to record a dose, and what was recorded.
  schedule: {
    capture: "medication-form",
    box: [12, 460, 1182, 1600],
    isPage: true,
  },
  record: {
    capture: "health-sheet",
    box: [12, 1290, 1182, 1200],
    isPage: true,
  },
  statuses: {
    capture: "dose-history",
    box: [12, 1330, 1182, 755],
    isPage: true,
  },
  doses: {
    capture: "medication-week",
    box: [12, 520, 1182, 760],
    isPage: true,
  },
  several: { capture: "log-several", box: [12, 360, 1182, 1485], isPage: true },
  trend: { capture: "trends", box: [84, 668, 1038, 1480] },
  calendar: {
    capture: "practice-history",
    box: [60, 549, 1086, 1146],
    radius: 71,
  },
  filters: {
    capture: "video-filters",
    box: [12, 680, 1182, 1420],
    isPage: true,
  },
  routines: { capture: "routines", box: [60, 1067, 1086, 1020], radius: 71 },
  ways: { capture: "practice-ways", box: [12, 1130, 1182, 1070], isPage: true },
  resources: { capture: "resources", box: [12, 520, 1182, 1715], isPage: true },
  settings: {
    capture: "profile-settings",
    box: [12, 205, 1182, 1545],
    isPage: true,
  },
  include: {
    capture: "summary-include",
    box: [12, 905, 1182, 1110],
    isPage: true,
  },
  summary: { capture: "summary", box: [84, 606, 1038, 1490] },
  records: { capture: "summary-symptoms", box: [84, 685, 1038, 1165] },
  // One row of the symptom history, for a severity other than the one in the
  // whole screen. The tops are repeated in src/content/screens.ts.
  ...Object.fromEntries(
    levels
      .filter((level) => level !== 2)
      .flatMap((level) => [
        [
          `entry-${level}-due`,
          { capture: `entry-${level}-due`, box: [0, 1664, 1206, 165] },
        ],
        [
          `entry-${level}-done`,
          { capture: `entry-${level}-done`, box: [0, 1352, 1206, 165] },
        ],
      ]),
  ),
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

for (const name of screens) {
  manifest[`app-${name}`] = await themed(
    `app-${name}`,
    (theme) => sharp(capture(name, theme)),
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

// The report of the recorded exercise, which is one long page.
manifest["exercise-report"] = await themed(
  "exercise-report",
  (theme) => sharp(capture("exercise-report", theme)),
  [390, 720, 1080],
  50,
);

// The recorded exercise. Its screen is dark in both themes, so each picture has
// one version. The poster is the first thing in the demo, and the peak is a
// moment when the ring is full.
const clips = {};
for (const name of ["exercise", "comparison"]) {
  const file = await readFile(path.join(session, `${name}.mp4`));
  clips[name] = await save(name, "mp4", file);
}
for (const name of ["exercise-poster", "exercise-peak"]) {
  const source = sharp(path.join(session, `${name}.png`));
  const { width, height } = await source.metadata();
  const few = await source
    .clone()
    .resize({ width: 24 })
    .webp({ quality: 50 })
    .toBuffer();
  manifest[name] = {
    width,
    height,
    light: await encode(name, source, [390, 720, 1206], 50),
    blur: `data:image/webp;base64,${few.toString("base64")}`,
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
  /** A tiny version as a data address, to show while the picture loads. */
  blur?: string;
};

export const pictures = ${JSON.stringify(manifest, null, 2)} satisfies Record<string, Picture>;

export const clips = ${JSON.stringify(clips, null, 2)} as const;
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
