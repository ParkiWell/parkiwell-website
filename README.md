<div align="center">

<img src="public/brand/mark.svg" alt="" width="72">

# ParkiWell website

The website for [ParkiWell](https://github.com/ParkiWell/ParkiWell), an app for
keeping track of Parkinson's medications, symptoms, and exercise.

[parkiwell.com](https://parkiwell.com)

</div>

<!-- site-shots:start -->
<p align="center">
  <img src="docs/site/hero-8f830bdb.webp" alt="The top of the home page: the headline beside a phone wrapped in sheer blue cloth" width="100%">
</p>
<p align="center">
  <img src="docs/site/motion-coach-64583ea1.webp" alt="The Motion Coach section, with an instructor's movement tracked during an arm raise" width="32%">
  <img src="docs/site/records-1ad394be.webp" alt="Medication, symptom, and practice records in the dark theme" width="32%">
  <img src="docs/site/launch-list-6dd1d2e6.webp" alt="The launch list form below the ParkiWell mark" width="32%">
</p>
<!-- site-shots:end -->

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
- Animation is CSS. Visitors who prefer reduced motion get the finished page, and
  the page is readable without JavaScript.

ParkiWell is a personal record-keeping and exercise practice tool. It is not a
medical device and does not provide medical advice, diagnosis, or treatment.

## How it works

### Pages

Pages are React Server Components. The parts that need a script are the header,
the launch list form, and the Motion Coach demonstration.

The text of the feature pages is in `src/content/features.ts`. The legal
documents are Markdown files copied from the app's repository, and
`src/lib/legal.ts` turns them into HTML at build time.

### Color and appearance

`src/styles/tokens.css` defines the colors for the light and dark themes. Two
scopes replace those colors inside a section: `.night` for Motion Coach and
`.cobalt` for the closing section. A section also names its scope in a
`data-scope` attribute, and the header takes the colors of the section behind it.

### Pictures

The cloth, the phones, and the ParkiWell mark are rendered in Blender with the
app's own screenshots on the phones. `scripts/pictures.mjs` encodes them as AVIF
and WebP at fixed widths and writes the manifest in `src/lib/pictures.ts`.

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
│   ├── content/              Feature text and legal documents
│   ├── lib/                  Site constants, theme switching, and generated manifests
│   └── styles/               One file per concern, imported by app/globals.css
│
├── scripts/
│   ├── art/                  Blender scenes, app screenshots, and the exercise clips
│   ├── pictures.mjs          Encodes everything in public/art
│   ├── social-card.mjs       Draws the share card and the icons
│   └── readme-shots.mjs      Captures the pictures in this file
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

| Variable | Purpose | If it is unset |
| -- | -- | -- |
| `SUPABASE_URL` | Address of the Supabase project that stores the launch list | The form says that it could not add the address and gives an email address |
| `SUPABASE_ANON_KEY` | Public key for that project | The same |
| `GOOGLE_SITE_VERIFICATION` | Ownership token for Google Search Console | The tag is left out |
| `BING_SITE_VERIFICATION` | Ownership token for Bing Webmaster Tools | The tag is left out |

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

| Status | `state` | Meaning |
| -- | -- | -- |
| 200 | `ok` | The address is on the list |
| 400 | `invalid` | The text is not an email address |
| 429 | `busy` | More than five requests in a minute |
| 503 | `unavailable` | The address could not be stored |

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
in WebKit at the size of a phone. They start the server if nothing is using the
port. The launch list credentials are blanked, so a test cannot write to the real
list.

## Development

### Updating pictures

Generated files carry a hash of their contents in their names. Do not edit
`public/art`, `src/lib/pictures.ts`, or `src/lib/brand.ts` by hand.

The sources are the app's screenshots in `scripts/art/screens`. When the app's
design changes, replace them and check the crops in `scripts/pictures.mjs`. Running
the app with `tool/demo_app.dart`, in its own repository, fills it with sample
records. Take every screenshot at the same time of day, because the screens show
the time of each dose.

Render the artwork and prepare the clips first. The setup is described at the top
of `scripts/art/render.py` and `scripts/art/instructor.py`. Then run:

```bash
node scripts/pictures.mjs RENDERS_DIR CLIPS_DIR
npm run build
node scripts/social-card.mjs RENDERS_DIR
npm run build && npm run start -- --port 3210
node scripts/readme-shots.mjs                 # in a second terminal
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
  Institute on Aging, part of the National Institutes of Health. It is in the
  public domain.
- The typeface is [Hanken Grotesk](https://github.com/marcologous/hanken-grotesk),
  under the SIL Open Font License.

## Related repositories

- [ParkiWell/ParkiWell](https://github.com/ParkiWell/ParkiWell): the app
