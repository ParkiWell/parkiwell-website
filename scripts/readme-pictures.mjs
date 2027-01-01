// Draws the pictures and diagrams of the README, in the light and the dark theme.
//
//   npm run build && npm run start -- --port 3210
//   node scripts/readme-pictures.mjs [url]
//
// Everything is put together on a page of the running website, so it has the site's
// phone, colors, and typeface, and the app's real screens. Filenames carry a hash of
// their contents, and the script writes the new names into README.md.
import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const BASE = process.argv[2] ?? "http://127.0.0.1:3210";
const OUT = path.join(process.cwd(), "docs", "images");
const README = path.join(process.cwd(), "README.md");

// The manifest is JSON between two lines of TypeScript.
const manifest = await readFile("src/lib/pictures.ts", "utf8");
const pictures = JSON.parse(
  manifest.match(/pictures = (\{[\s\S]*?\n\}) satisfies/)[1],
);
/** The largest file of a picture. Some look the same in both themes. */
const file = (name, theme) =>
  (pictures[name][theme] ?? pictures[name].light).avif
    .split(", ")
    .at(-1)
    .split(" ")[0];

// The drawings of the icons are in src/components/icons.tsx.
const icons = await readFile("src/components/icons.tsx", "utf8");
const icon = (name) => {
  const [, body] = icons.match(
    new RegExp(
      `const ${name} = [\\s\\S]*?<Base \\{\\.\\.\\.props\\}>([\\s\\S]*?)</Base>`,
    ),
  );
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
};

/** A phone of the website with one screen of the app. */
const phone = (name) => `<div data-screen="${name}"></div>`;

const column = (title, text, picture) => `
  <section class="column">
    <h2>${title}</h2>
    <p>${text}</p>
    <div class="column__picture"><img data-picture="${picture}"></div>
  </section>`;

const step = (name, title, text) => `
  <li><span class="sign">${icon(name)}</span><div><h2>${title}</h2><p>${text}</p></div></li>`;

const route = (when, who, what) => `
  <li><p class="when">${when}</p><div class="who"><h2>${who}</h2><p>${what}</p></div></li>`;

const arrow = `<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg>`;

const boards = {
  medications: phone("app-health"),
  symptoms: phone("app-symptoms-due"),
  "motion-coach": phone("exercise-peak"),
  practice: phone("app-practice"),
  "text-standard": phone("app-home"),
  "text-extra-large": phone("app-text-2"),
  "text-largest": phone("app-text-4"),
  contrast: phone("app-text-0-contrast"),
  records: `<div class="board columns">
    ${column("Record", "Medication doses, symptoms, and practice sessions", "today")}
    ${arrow}
    ${column("Look back", "Charts and a history of everything you’ve recorded", "trend")}
    ${arrow}
    ${column("Share", "A health summary with the records that you choose", "summary")}
  </div>`,
  exercise: `<div class="board session">
    ${phone("exercise-peak")}
    <ol>
      ${step("Person", "Follow the movement", "A moving figure demonstrates the exercise, and short instructions tell you what to do.")}
      ${step("Ring", "See how far you’re moving", "The ring around the camera view is full when you reach your usual range.")}
      ${step("Repeat", "Keep count of repetitions", "Motion Coach counts a repetition each time you return to the starting position.")}
      ${step("Page", "Read your report", "See your range of motion and your pace, and watch yourself next to the demonstration.")}
    </ol>
    ${phone("exercise-report")}
  </div>`,
  information: `<div class="board routes">
    <section class="device">
      <span class="sign">${icon("Device")}</span>
      <h2>Your phone</h2>
      <p>Your health records are stored here and encrypted.</p>
      <p>Camera images are processed here and then discarded.</p>
    </section>
    <ul>
      ${route("When the app opens", "Supabase", "A request to check which features are available")}
      ${route("If you create an account", "Supabase", "Your health records, stored online in your account")}
      ${route("When you look for videos", "YouTube", "Technical information and the video you open")}
      ${route("When you use Motion Coach", "Google", "Technical information, but no images or body positions")}
      ${route("If you turn on AI summaries", "Anthropic", "Scores and repetition counts, but not your name or video")}
      ${route("If you share a health summary", "People you choose", "The records that you included")}
    </ul>
  </div>`,
};

const css = `
  html, body { background: transparent !important }
  body { margin: 0; padding: 60px; width: 1120px }
  .plate { width: max-content; margin-bottom: 60px }
  .plate:not(:has(.board)) { padding: 10px 40px 50px }
  /* A short shadow, which fits in the picture. */
  .phone__shadow { box-shadow: 0 6px 14px var(--inside) rgb(var(--shade) / 0.2), 0 16px 26px var(--inside) rgb(var(--shade) / 0.16) !important }
  .phone { --phone: 300px !important }
  .board { box-sizing: border-box; width: 1000px; padding: 44px; border: 1px solid var(--line); border-radius: 28px; background: var(--mist); color: var(--ink) }
  .board h2 { margin: 0; font-size: 21px; font-weight: 600; line-height: 1.3; letter-spacing: -0.01em }
  .board p { margin: 4px 0 0; color: var(--muted); font-size: 17px; line-height: 1.45 }
  .board ol, .board ul { margin: 0; padding: 0; list-style: none }
  .sign { display: grid; flex: none; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: var(--drop); color: var(--link) }
  .sign svg { width: 24px; height: 24px }
  .arrow { flex: none; align-self: center; width: 30px; color: var(--link) }

  .columns { display: flex; gap: 20px }
  .column { display: flex; flex: 1; flex-direction: column }
  .column p { min-height: 50px }
  .column__picture { overflow: hidden; height: 372px; margin-top: 20px; border: 1px solid var(--line); border-radius: 18px; background: var(--surface) }
  .column__picture img { display: block; width: 100%; height: auto }

  .session { display: grid; grid-template-columns: 236px 1fr 236px; align-items: center; gap: 48px }
  .session .phone { --phone: 236px !important }
  .session ol { display: grid; gap: 26px }
  .session li { display: flex; gap: 16px }

  .routes { display: grid; grid-template-columns: 270px 1fr; gap: 0 }
  .device { display: flex; flex-direction: column; justify-content: center; gap: 12px; padding: 30px; border-radius: 22px; background: var(--surface); box-shadow: var(--paper-shadow) }
  .routes li { display: grid; grid-template-columns: 262px 1fr; align-items: center; padding: 11px 0 }
  .routes .when { position: relative; align-self: center; margin: 0; padding: 0 18px 8px; border-bottom: 2px solid var(--edge); color: var(--ink); font-size: 16px; text-align: center; white-space: nowrap }
  .routes .when::after { content: ""; position: absolute; right: 1px; bottom: -6px; width: 8px; height: 8px; border: solid var(--edge); border-width: 2px 2px 0 0; transform: rotate(45deg) }
  .who { margin-left: 10px; padding: 12px 20px; border: 1px solid var(--line); border-radius: 16px; background: var(--surface) }
  .who h2 { font-size: 18px }
  .who p { margin-top: 1px; font-size: 16px }
`;

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
const written = {};
async function save(name, buffer, width) {
  const image = await sharp(buffer)
    .resize({ width })
    .webp({ quality: 86, effort: 6 })
    .toBuffer();
  const hash = createHash("sha256").update(image).digest("hex").slice(0, 8);
  written[name] = `${name}-${hash}.webp`;
  await writeFile(path.join(OUT, written[name]), image);
  console.log(written[name], `${(image.length / 1024).toFixed(0)} kB`);
}

const browser = await chromium.launch();
await Promise.all(
  ["light", "dark"].map(async (theme) => {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 800 },
      colorScheme: theme,
      deviceScaleFactor: 2,
      reducedMotion: "reduce",
    });
    await page.goto(BASE, { waitUntil: "networkidle" });
    await save(`home-${theme}`, await page.screenshot(), 1600);
    // A picture taller than the window would be cut off.
    await page.setViewportSize({ width: 1280, height: 1400 });

    await page.evaluate(
      ({ boards, css, files }) => {
        const shape = document.querySelector(".phone.try__phone");
        const screen = (name) => {
          const copy = shape.cloneNode(true);
          copy.className = "phone";
          const image = new Image();
          image.src = files[name];
          // A report is longer than the screen, which shows its top.
          image.style.objectPosition = "top";
          copy.querySelector(".phone__screen").replaceChildren(image);
          return copy;
        };
        const style = document.createElement("style");
        style.textContent = css;
        document.head.append(style);
        document.body.innerHTML = Object.entries(boards)
          .map(
            ([name, html]) => `<div class="plate" id="${name}">${html}</div>`,
          )
          .join("");
        for (const place of document.querySelectorAll("[data-screen]"))
          place.replaceWith(screen(place.dataset.screen));
        for (const image of document.querySelectorAll("[data-picture]"))
          image.src = files[image.dataset.picture];
      },
      {
        boards,
        css,
        files: Object.fromEntries(
          Object.keys(pictures).map((name) => [name, file(name, theme)]),
        ),
      },
    );
    await page.waitForLoadState("networkidle");
    await page.evaluate(() =>
      Promise.all([...document.images].map((image) => image.decode())),
    );
    for (const [name, html] of Object.entries(boards)) {
      const plate = page.locator(`#${name}`);
      await save(
        `${name}-${theme}`,
        await plate.screenshot({ omitBackground: true }),
        html.includes("board") ? 2000 : 520,
      );
    }
  }),
);
await browser.close();

const readme = await readFile(README, "utf8");
await writeFile(
  README,
  readme.replace(/docs\/images\/([a-z-]+?)-[0-9a-f]{8}\.webp/g, (_, name) => {
    if (!written[name]) throw new Error(`no picture is called ${name}`);
    return `docs/images/${written[name]}`;
  }),
);
const unused = Object.values(written).filter(
  (name) => !readme.includes(name.replace(/-[0-9a-f]{8}\.webp$/, "-")),
);
if (unused.length) console.log("not in the README:", unused.join(", "));
