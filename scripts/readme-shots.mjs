// Captures the pictures of this website that the README shows.
//
//   npm run build && npm run start -- --port 3210
//   node scripts/readme-shots.mjs [url]
//
// Filenames carry a hash of their contents. The README block between the
// `site-shots` markers is rewritten to match.
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const BASE = process.argv[2] ?? "http://127.0.0.1:3210";
const OUT = path.join(process.cwd(), "docs", "site");
const README = path.join(process.cwd(), "README.md");

// `below` moves the page that many pixels past the top of the section.
const shots = [
  {
    name: "hero",
    theme: "light",
    at: "main",
    width: 1280,
    alt: "The top of the home page: the headline beside an upright phone that shows the app's home screen, in front of sheer blue cloth",
  },
  {
    name: "motion-coach",
    theme: "light",
    at: ".coach .mode",
    below: -100,
    // The picture before the recording plays, where the ring is full.
    isStill: true,
    width: 900,
    alt: "The Motion Coach section: a phone that plays a recorded exercise, with a switch to the session report above it and the steps of the exercise beside it",
  },
  {
    name: "display",
    theme: "dark",
    at: ".try",
    below: -110,
    width: 900,
    alt: "The choice of text size and contrast beside a phone that shows the result, in the dark theme",
  },
  {
    name: "launch-list",
    theme: "dark",
    at: ".closing",
    below: 180,
    width: 900,
    alt: "The launch list form beside the ParkiWell mark in the dark theme",
  },
];

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();

const built = await Promise.all(
  shots.map(async (shot) => {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      colorScheme: shot.theme,
      deviceScaleFactor: 2,
      reducedMotion: shot.isStill ? "reduce" : "no-preference",
    });
    await page.goto(BASE, { waitUntil: "networkidle" });
    await page.evaluate(({ at, below = 0 }) => {
      const section = document.querySelector(at);
      if (!section) throw new Error(`nothing matches ${at}`);
      const top = section.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + below, behavior: "instant" });
    }, shot);
    // Wait for the entrance to finish and for the pictures to load.
    await page.waitForTimeout(3000);

    const image = await sharp(await page.screenshot())
      .resize({ width: shot.width })
      .webp({ quality: 84, effort: 6 })
      .toBuffer();
    await page.close();
    const hash = createHash("sha256").update(image).digest("hex").slice(0, 8);
    const file = `${shot.name}-${hash}.webp`;
    await writeFile(path.join(OUT, file), image);
    console.log(file, `${(image.length / 1024).toFixed(0)} kB`);
    return { ...shot, file };
  }),
);
await browser.close();

const keep = new Set(built.map((shot) => shot.file));
for (const file of await readdir(OUT)) {
  if (!keep.has(file)) await rm(path.join(OUT, file));
}

const [hero, ...rest] = built;
const image = (shot, width) =>
  `  <img src="docs/site/${shot.file}" alt="${shot.alt}" width="${width}">`;
const block = [
  "<!-- site-shots:start -->",
  '<p align="center">',
  image(hero, "100%"),
  "</p>",
  '<p align="center">',
  ...rest.map((shot) => image(shot, "32%")),
  "</p>",
  "<!-- site-shots:end -->",
].join("\n");

const markers = /<!-- site-shots:start -->[\s\S]*?<!-- site-shots:end -->/;
const readme = await readFile(README, "utf8");
if (!markers.test(readme)) throw new Error("README has no site-shots markers");
await writeFile(
  README,
  readme.replace(markers, () => block),
);
