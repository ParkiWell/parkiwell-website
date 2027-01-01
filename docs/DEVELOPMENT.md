# Development guide

This guide explains how [parkiwell.com](https://parkiwell.com) is built, how to run it,
and how to update its pictures and legal documents. The app is in a separate repository,
[ParkiWell/ParkiWell](https://github.com/ParkiWell/ParkiWell).

- [Overview](#overview)
- [How it works](#how-it-works)
- [Project structure](#project-structure)
- [Running](#running)
- [Testing](#testing)
- [Updating pictures](#updating-pictures)
- [Deployment](#deployment)

## Overview

The site introduces the app, explains Motion Coach, collects email addresses for
the launch, and publishes the support and legal pages. ParkiWell has not been
released yet, so there are no download links.

- Every page is statically prerendered. The launch list endpoint is the only dynamic
  route.
- All fonts, images, videos, and scripts are served from the same origin, and the
  Content Security Policy blocks other sources.
- The site has no analytics and sets no cookies. The selected theme is stored in
  `localStorage`.
- The phone previews use real app screenshots. Two of them, at the top of the home page
  and the Medications page, are interactive. The Motion Coach demo plays a recorded
  exercise and shows the corresponding exercise report.
- With `prefers-reduced-motion`, pages render in their final state without animation.
  Pages remain readable without JavaScript.

## How it works

### Pages

Pages are React Server Components. Client Components handle the interactive parts, such
as the header, the launch list form, the demos, and the WebGL animations.

Each feature page has its own file in `src/app/features`, because their layouts differ.
`src/content/features.ts` contains their shared metadata, including paths, link labels,
and descriptions. The legal documents are Markdown files copied from the app's
repository, and `src/lib/legal.ts` turns them into HTML at build time.

`src/lib/site.ts` defines the navigation, the footer links, and the title template that
adds "ParkiWell" to each page title. `src/lib/metadata.ts` generates the rest of the
page metadata.

### Layout

`src/styles/layout.css` contains the shared layout classes. Two-column sections use
`.split`, which has a 5:7 column ratio, so the right column aligns across the site. In
`tokens.css`, `--between` sets the gap between columns, and `--section` sets the
vertical spacing of a section.

Nest media queries inside the rule that they modify. A separate media query can be
overridden by a later base rule, because both have the same specificity.

### Color and appearance

`src/styles/tokens.css` defines the colors for the light and dark themes. Most sections
have a flat background, either `--page` or the slightly cooler `--mist`. The hero,
Motion Coach, and closing sections have cloth backgrounds. The `.sky` and `.cobalt`
scopes override the color tokens in the last two, and each scope has light and dark
variants.

The header is a glass capsule whose colors depend only on the theme, so it looks
the same over every section.

### The phones

`src/components/phone.tsx` renders every phone on the site, always upright and at the
same size. The metal sides are HTML elements positioned with CSS 3D transforms and
viewed slightly from the right. The front is a regular element layered on top, so its
text stays sharp.

There are three ways to show the app:

| Component      | Use it for                                                                                         |
| -------------- | -------------------------------------------------------------------------------------------------- |
| `Phone`        | A stationary phone, including one whose screen is changed by an adjacent control                   |
| `TurningPhone` | The hero phone, which rotates slightly toward the pointer or when dragged, then returns to upright |
| `Crop`         | A cropped area of a screenshot, without a phone frame                                              |

`use-turn.ts` animates the rotation with a damped spring. It updates only `transform`
and `opacity`, so it does not trigger layout. Touch input rotates the phone only during
a drag, and the phone does not follow the mouse when reduced motion is enabled.

The interactive demo in the hero has three parts:

- `src/lib/demo.ts` manages the state: the navigation path, whether the dose was
  recorded, and the severity of the logged symptom. A reducer updates it, and `screenOf`
  selects the matching screenshot. The module does not depend on browser APIs, so the
  tests can cover every combination.
- `src/content/screens.ts` lists the screenshots and the coordinates of each button in
  screenshot pixels.
- `app-demo.tsx` overlays HTML buttons at those coordinates, so the demo works with a
  keyboard and a screen reader. Buttons below the phone start the main tasks, and a
  status message describes the result of each action.

Small buttons have a touch target larger than their visible area. The buttons of a new
screen appear only after its screenshot has loaded.

`layers.tsx` switches between stacked images, such as the text sizes and the severity
levels. It displays an image only after it has loaded, and it preloads the others when
the visitor hovers over or focuses the controls.

### The Motion Coach demo

`coach-demo.tsx` shows an exercise and its report on one phone, on the home page and the
Motion Coach page. A switch above the phone changes the screen and the adjacent steps
together. The hidden stage still reserves its space, which prevents layout shifts.

There are two sets of controls:

- The app's own buttons on the phone: pause, Finish, the video comparison controls, and
  Practice again. `coach-demo.tsx` overlays HTML buttons on the recording and the
  report.
- The steps beside the phone, which stay in sync with the recording. Selecting a step
  jumps to that part of it. On small screens the steps are plain text, because the phone
  is out of view by the time the visitor reaches them.

The recording is a real app session. The simulator has no camera, so the app processed
footage from an older exercise video instead. A different person performs the
demonstration, so the comparison shows two people, and the results vary between
repetitions. The session has four parts: a clip of the exercise, a clip of the video
comparison, the report as one tall image, and `src/content/session.ts`. That file
contains the timestamps and coordinates that connect them, such as the start time of
each step. All results were generated by the app.

`use-clip.ts` controls video playback. A video is downloaded when it first needs to
play, and it pauses when the phone is off screen or the other stage is selected.
Autoplay is disabled when reduced motion or the browser's data saver is enabled. If a
video fails to load, the current image stays visible and a message below the phone
explains how to retry.

### Links to a section or an answer

Links with a URL fragment, such as `/#get` or `/support#move`, are plain anchor
elements. They create history entries without state, which the Next.js router ignores on
back navigation, leaving the wrong page on screen. `anchor-history.tsx` adds the missing
state.

FAQ entries on the Support page have an `id` if other pages link to them.
`open-answer.tsx` expands the FAQ entry identified by the URL fragment, even when the
same link is followed twice. Without JavaScript, the link still scrolls to the entry.

### Animated cloth and logo

`live-cloth.tsx` and `live-mark.tsx` render the cloth and the logo with WebGL, using a
small helper in `src/lib/webgl.ts`. Static images in the HTML serve as a fallback when
WebGL is unavailable. Each canvas is initialized shortly before it enters the viewport.

Rendering stops while the canvas is off screen, when reduced motion is enabled, and
after a visitor presses "Pause background motion". That button also pauses the exercise
recording.

### Pictures

The cloth and the ParkiWell mark are rendered in Blender. The app screens and crops are
real screenshots. `scripts/pictures.mjs` encodes them as AVIF with a WebP fallback and
generates the manifest in `src/lib/pictures.ts`. `crop.tsx` never scales a crop beyond
its size on a phone, which keeps the app's text at a consistent size across the site.

Most images have light and dark variants. Both are in the HTML, and CSS hides the
inactive one. Images are lazy-loaded, so browsers do not download the hidden variant.
The hero image is preloaded.

### Launch list

The sign-up flow has four steps:

1. The form posts to `/api/launch-list` on this origin. It works with and without
   JavaScript.
2. The route handler validates the address and limits each IP address to five requests
   per minute. A honeypot field and a timing check filter out simple bots.
3. The server inserts a row into the `launch_list` table in Supabase.
4. The form confirms the sign-up or displays an error message. If the address could not
   be stored, the message includes the support email address.

Duplicate addresses get the same response as new ones, so the endpoint does not reveal
who has signed up.

## Project structure

```
.
├── src/
│   ├── app/                  Routes, metadata, sitemap, and the launch list endpoint
│   ├── components/
│   │   ├── home/             Sections of the home page, in the order they appear
│   │   └── ...               Header, footer, pictures, forms, and legal pages
│   ├── content/              Feature metadata, phone screens, and legal documents
│   ├── lib/                  Navigation, demo state, themes, motion, WebGL
│   └── styles/               One file per concern, imported by app/globals.css
│
├── scripts/
│   ├── art/                  Blender scenes, app screenshots, and the clip cutter
│   ├── pictures.mjs          Encodes everything in public/art
│   ├── social-card.mjs       Draws the share card and the icons
│   └── readme-pictures.mjs   Draws the pictures and diagrams in the README
│
├── public/
│   ├── art/                  Generated pictures and clips
│   └── brand/                Mark, icons, and share card
│
├── supabase/launch_list.sql  Launch list table and its access policies
└── tests/                    Playwright tests
```

## Requirements

- Node.js 20.9 or later
- npm

## Installation

```bash
git clone https://github.com/ParkiWell/parkiwell-website.git
cd parkiwell-website
npm install
```

## Configuration

The site runs without any configuration. Set these variables in `.env.local` for
development, or in the hosting provider's settings for a deployment.

| Variable                   | Purpose                                                 | If it is unset                                                    |
| -------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------- |
| `SUPABASE_URL`             | URL of the Supabase project that stores the launch list | The form displays an error message with the support email address |
| `SUPABASE_ANON_KEY`        | Public key for that project                             | Same as above                                                     |
| `GOOGLE_SITE_VERIFICATION` | Ownership token for Google Search Console               | The tag is left out                                               |
| `BING_SITE_VERIFICATION`   | Ownership token for Bing Webmaster Tools                | The tag is left out                                               |

Run `supabase/launch_list.sql` in the Supabase project before you set the first two
variables. Its row-level security policies and grants allow the anonymous key to insert
rows and nothing else. Do not use the service role key here.

## Running

```bash
npm run dev      # http://localhost:3000
```

To run the production build:

```bash
npm run build
npm run start
```

## API

### `POST /api/launch-list`

The endpoint accepts JSON or form data with an `email` field. Requests with an
`Accept: application/json` header receive one of these responses:

| Status | `state`       | Meaning                             |
| ------ | ------------- | ----------------------------------- |
| 200    | `ok`          | The address is on the list          |
| 400    | `invalid`     | The text is not an email address    |
| 429    | `busy`        | More than five requests in a minute |
| 503    | `unavailable` | The address could not be stored     |

Without that header, the endpoint redirects to `/#launch-<state>`, where the page
displays the corresponding message.

## Testing

```bash
npm run lint
npm run build
npx playwright install chromium webkit   # once
npm run test
```

The tests run against the production build on port 3210, in desktop Chromium and in
WebKit with a phone-sized viewport. They always start their own server with the launch
list credentials blanked, so a test cannot write to the real list. If the port is in
use, the suite exits with an error. Set `TEST_PORT` to use a different one:

```bash
TEST_PORT=3221 npm run test
```

## Development

### Updating pictures

Generated filenames include a content hash. Do not edit `public/art`,
`src/lib/pictures.ts`, or `src/lib/brand.ts` by hand.

The sources are the app's screenshots in `scripts/art/screens`. The README in that
folder lists each one with its state, the page that uses it, and the version of the app.
When the app's design changes, replace them, then check the crops in
`scripts/pictures.mjs`, the button coordinates in `src/content/screens.ts`, and the alt
text. In the app's repository, `tool/demo_app.dart` starts the app with sample records.
Take every screenshot at 9:41 AM on December 30, 2026, because the screens show the time
of each dose.

The Motion Coach report is a series of screenshots stitched into one tall image. The
report, the two clips, and the timestamps in `src/content/session.ts` come from the same
session, so replace them together.

Render the artwork and prepare the clips first. The setup is described at the top
of `scripts/art/render.py` and `scripts/art/session.sh`. Then run:

```bash
node scripts/pictures.mjs RENDERS_DIR SESSION_DIR
npm run build && npm run start -- --port 3210

# In a second terminal, while that server runs:
node scripts/social-card.mjs
node scripts/readme-pictures.mjs
```

### Updating the legal documents

Copy the Markdown files from `legal/` in the app's repository into `src/content`.
Do not change their wording here, because the app shows the same documents.

## Deployment

The site is deployed on Vercel. Pushes to `main` are deployed to production, and
pull requests get a preview. GitHub Actions runs the lint, build, and test steps
for both.

## Credits

- The exercise footage in the Motion Coach demonstration is from the National
  Institute on Aging, part of the National Institutes of Health.
  `scripts/art/screens/README.md` has the details of its source.
- The typeface is [Hanken Grotesk](https://github.com/marcologous/hanken-grotesk),
  under the SIL Open Font License.
