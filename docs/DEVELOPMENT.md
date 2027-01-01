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

- Every page is prerendered. The launch list endpoint is the only route that runs
  on request.
- All fonts, pictures, clips, and scripts come from the site's own origin, and the
  Content Security Policy blocks everything else.
- The site has no analytics and sets no cookies. A visitor's choice of light or
  dark appearance is kept in the browser's local storage.
- The phones show the app's own screens. Two of them, at the top of the home page and
  of the Medications page, are interactive. The Motion Coach demonstration
  plays one recorded exercise and shows the report that the app made of it.
- Visitors who prefer reduced motion get the finished page without animation, and
  the page is readable without JavaScript.

## How it works

### Pages

Pages are React Server Components. The parts that need a script are the header,
the launch list form, the demonstrations, and the moving cloth.

Each feature page has its own file in `src/app/features`, because the four are
composed differently. `src/content/features.ts` holds what other pages need to
know about them: the address, the names used in links, and the description. The
legal documents are Markdown files copied from the app's repository, and
`src/lib/legal.ts` turns them into HTML at build time.

`src/lib/site.ts` defines the navigation, the footer, and the title of every tab.
The root layout adds "ParkiWell" to a page's own title. `src/lib/metadata.ts`
builds the rest of the metadata.

### Layout

`src/styles/layout.css` has the layouts that every page is put together from. A
section with two sides uses `.split`, whose columns have the ratio 5 to 7, so the
right side starts at the same place throughout the site. `--between` in
`tokens.css` is the space between the two sides, and `--section` is the space above
and below a section.

A rule contains its own media queries. A media query in a separate place can be
undone by a base rule further down, because both have the same specificity.

### Color and appearance

`src/styles/tokens.css` defines the colors for the light and dark themes. Most
sections are flat, on `--page` or on the slightly cooler `--mist`. Three have
light and cloth of their own: the opening, Motion Coach, and the closing. The
`.sky` and `.cobalt` scopes replace the colors inside the last two, and each scope
has a light and a dark version.

The header is a glass capsule whose colors depend only on the theme, so it looks
the same over every section.

### The phones

`src/components/phone.tsx` draws every phone on the site, always upright and in the
same size. The metal sides are HTML elements that CSS places in 3D space, seen
from slightly to the right. The front is an ordinary element on top of them, so
its text stays sharp.

There are three ways to show the app:

| Component      | Use it for                                                                                                 |
| -------------- | ---------------------------------------------------------------------------------------------------------- |
| `Phone`        | A phone that stands still, even when a control next to it changes its screen                               |
| `TurningPhone` | The phone in the opening. It turns slightly toward the mouse or with a drag, and always returns to upright |
| `Crop`         | A detail of a screen, without a phone around it                                                            |

`use-turn.ts` moves the turning phone with a damped spring. It changes only
`transform` and `opacity`, so it does not trigger layout. A phone does not follow a
finger unless it is dragged, and it does not follow the mouse when the visitor
prefers reduced motion.

The demonstration in the opening has three parts:

- `src/lib/demo.ts` is the state: which pages are open, whether the dose was
  recorded, and which symptom was logged. A reducer changes it, and `screenOf`
  picks the capture that shows it. The state has no browser code, so the tests
  can walk through every combination.
- `src/content/screens.ts` lists the captures and the position of each button in
  capture pixels.
- `app-demo.tsx` places real HTML buttons at those positions, so the phone also
  works with a keyboard and a screen reader. Buttons below the phone start the
  most useful tasks, and a line of text says what happened.

Buttons that are small in the picture have a larger area to press. New buttons
appear only when the picture of their screen has loaded.

`layers.tsx` handles pictures that replace each other in the same place, such as the text
sizes and the severity levels. It shows a new picture once its file has loaded. The others
are loaded when the visitor reaches the controls.

### The Motion Coach demonstration

`coach-demo.tsx` shows an exercise and its report on one phone, on the home page and
on the Motion Coach page. A switch above the phone changes the screen and the steps
beside it together. The other stage keeps its place in the layout, so the phone and
the page never move.

There are two ways to control it:

- The buttons on the phone are the app's own: pause, Finish, the buttons of the
  video comparison, and Practice again. `coach-demo.tsx` places real HTML buttons
  over their picture.
- The steps beside the phone explain what it shows. They follow the recording, and
  pressing a step jumps to that part of it. On a small screen the phone is out of view by
  then, so the steps are text.

The recording is a real session in the app. The simulator has no camera, so the app
follows footage of a person from an old exercise video. A different person
demonstrates the movement, so the comparison shows two people, and the results vary
between repetitions. The session has four parts: a clip of the exercise, a clip of the
video comparison, the report as one long picture, and `src/content/session.ts`. That file
has the moments and positions that connect them, such as the second at which each step
begins. All results come from the app.

`use-clip.ts` runs a recording. The file is downloaded when it first has to play, and
playback stops when the phone is off screen or the other stage is chosen. With
reduced motion, or if the browser saves data, the recording waits for a press. If the
file cannot be loaded, the picture stays and a message below the phone says how to try
again.

### Links to a section or an answer

A link with a fragment, such as `/#get` or `/support#move`, is a plain anchor. It
creates a history entry without state, which Next.js ignores on Back, so the wrong
page would stay on screen. `anchor-history.tsx` gives these entries a state.

Questions on the Support page that other pages link to have an `id`.
`open-answer.tsx` opens the question that the address names, even when the same link
is followed twice. Without JavaScript the link still leads to the question.

### Moving cloth and logo

`live-cloth.tsx` and `live-mark.tsx` draw the cloth and the logo with WebGL through a
small helper in `src/lib/webgl.ts`. The rendered pictures are in the HTML
underneath, and they stay visible if WebGL is not available. A canvas is set up
when it comes close to the window.

Drawing stops while the canvas is off screen, when the visitor prefers reduced
motion, and after a visitor presses "Pause background motion". That button also
pauses the exercise recording.

### Pictures

The cloth and the ParkiWell mark are rendered in Blender. The screens and the
close-ups are the app's own screenshots. `scripts/pictures.mjs` encodes them as
AVIF, with one WebP for older browsers, and writes the manifest in
`src/lib/pictures.ts`. `crop.tsx` never shows a close-up larger than it is on a
phone, so the app's text has one size throughout the site.

Most pictures have a light and a dark version. Both are in the HTML, and CSS
hides the one that is not in use. Every image is lazy, so browsers do not download
the hidden version. The opening picture is preloaded.

### Launch list

A submitted address follows these steps:

1. The form posts to `/api/launch-list` on this origin. It works with and without
   JavaScript.
2. The route rejects invalid addresses and limits each visitor to five requests a
   minute. A hidden field and a timing check filter out simple scripts.
3. The server adds one row to the `launch_list` table in Supabase.
4. The form confirms the address, or explains what went wrong and gives an email
   address to write to.

An address that is already on the list gets the same answer as a new one, so the
endpoint does not reveal who has signed up.

## Project structure

```
.
├── src/
│   ├── app/                  Routes, metadata, sitemap, and the launch list endpoint
│   ├── components/
│   │   ├── home/             Sections of the home page, in the order they appear
│   │   └── ...               Header, footer, pictures, forms, and legal pages
│   ├── content/              Feature index, the phones' screens, and legal documents
│   ├── lib/                  Navigation, demonstration state, themes, motion, WebGL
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

| Variable                   | Purpose                                                     | If it is unset                                                             |
| -------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------- |
| `SUPABASE_URL`             | Address of the Supabase project that stores the launch list | The form says that it could not add the address and gives an email address |
| `SUPABASE_ANON_KEY`        | Public key for that project                                 | The same                                                                   |
| `GOOGLE_SITE_VERIFICATION` | Ownership token for Google Search Console                   | The tag is left out                                                        |
| `BING_SITE_VERIFICATION`   | Ownership token for Bing Webmaster Tools                    | The tag is left out                                                        |

Apply `supabase/launch_list.sql` to the Supabase project before you set the first
two. The policies allow the anonymous key to insert an address and nothing else.
Do not use the service role key here.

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

The endpoint accepts JSON or a form post with an `email` field. A JSON request
with an `Accept: application/json` header gets one of these answers:

| Status | `state`       | Meaning                             |
| ------ | ------------- | ----------------------------------- |
| 200    | `ok`          | The address is on the list          |
| 400    | `invalid`     | The text is not an email address    |
| 429    | `busy`        | More than five requests in a minute |
| 503    | `unavailable` | The address could not be stored     |

A plain form post is redirected to `/#launch-<state>`, where the page has a message
for each outcome.

## Testing

```bash
npm run lint
npm run build
npx playwright install chromium webkit   # once
npm run test
```

The tests run against the production build on port 3210, in desktop Chromium and
in WebKit at the size of a phone. They always start their own server with the
launch list credentials blanked, so a test cannot write to the real list. The
suite stops with an error if the port is in use. Choose another one with
`TEST_PORT`:

```bash
TEST_PORT=3221 npm run test
```

## Development

### Updating pictures

Generated files carry a hash of their contents in their names. Do not edit
`public/art`, `src/lib/pictures.ts`, or `src/lib/brand.ts` by hand.

The sources are the app's screenshots in `scripts/art/screens`. The README in that
folder lists each one with its state, the page that uses it, and the version of the app.
When the app's design changes, replace them, then check the crops in
`scripts/pictures.mjs`, the button positions in `src/content/screens.ts`, and the
alternative texts. In the app's repository, `tool/demo_app.dart` starts the app with
sample records. Take every screenshot at 9:41 AM on December 30, 2026, because the
screens show the time of each dose.

The Motion Coach report is a series of screenshots, joined to one long picture. The
report, the two clips, and the moments in `src/content/session.ts` belong to one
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
