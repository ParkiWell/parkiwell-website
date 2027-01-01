# App screenshots

These are real screenshots of the ParkiWell app, taken in the iPhone 17 Pro simulator at
1206 by 2622 pixels. Each picture exists in the light and the dark theme.

- **App version:** 1.1.0, commit `634986ded`. Screens that look the same in this version
  were taken from commit `62242b16`.
- **Moment:** Wednesday, December 30, 2026, at 9:41 AM
- **Sample person:** "Jordan", who does not exist. Jordan takes Carbidopa-Levodopa at
  6:00 AM, 9:30 AM, 1:00 PM, 4:30 PM, and 8:00 PM, Rasagiline at 8:00 AM, and Vitamin D
  on some days. The 9:30 AM dose is due. Yesterday's 1:00 PM dose was skipped, and
  yesterday's 8:00 PM dose has no record.

The sample shows how the app works. It is not a suggestion for treatment.

| Picture | State | Used in |
|---|---|---|
| `home` | A dose is due | Phone at the top of the home page, text size, share card |
| `home-taken`, `home-skipped` | Right after the dose was recorded | Phone |
| `home-taken-next`, `home-skipped-next` | Later, with the next dose | Phone |
| `home-saved`, `home-taken-saved`, `home-skipped-saved` | Right after a symptom was saved | Phone |
| `home-day` | The timeline of today, with earlier entries open | Home page, "Today's doses, symptoms, and practice" |
| `focus-home-*` | Home for each of the four things a person can see first | Home page, Home screen preferences |
| `text-1` to `text-4` | Larger text sizes | Home page, text size |
| `text-0-contrast` to `text-4-contrast` | The same with Increase Contrast | Home page, contrast |
| `dose-sheet`, `health-sheet` | Options for the dose, over Home and over Health | Phone, Medications page |
| `health`, `health-taken`, `health-skipped` | Medications in the Health tab | Phone, Medications page |
| `health-list` | Today's medications | Features page |
| `medication-form` | Schedule of a medication | Medications page |
| `medication-week` | The last seven days of one medication | Medications page |
| `dose-history` | Doses of the day before | Medications page |
| `symptoms-due`, `symptoms-done` | Symptoms in the Health tab, with and without a dose to record | Phone |
| `symptoms-due-saved`, `symptoms-done-saved`, `entry-*` | The same after a tremor was saved, for each severity | Phone |
| `log`, `log-unrated`, `log-1` to `log-5` | The form for symptoms, from empty to rated | Phone |
| `rate-1` to `rate-5` | The open list of severities | Phone, Symptoms page |
| `log-several` | Three symptoms at the same time | Symptoms page |
| `trends` | Tremor over 14 days | Home page, Symptoms page |
| `summary-include` | Choosing what a health summary includes | Symptoms page |
| `summary`, `summary-symptoms` | The preview of a health summary, from its top and from its symptoms | Home page, Symptoms page |
| `practice`, `practice-history`, `practice-ways` | The Practice tab | Phone, Practice page |
| `video-filters` | Filters for movement videos | Practice page |
| `motion-coach`, `exercise` | Motion Coach, and the page for arm raises | Phone |
| `routines` | The four routines | Motion Coach page |
| `exercise-report` | The whole report of the recorded exercise, as one long picture | Motion Coach demonstration |
| `community`, `resources` | Resources in the Community tab | Phone, Features page |
| `profile`, `profile-settings` | The Profile tab | Phone, Features page |

`scripts/pictures.mjs` cuts and encodes them. A picture that changes its layout also needs
new button positions in `src/content/screens.ts`, and its alternative text has to be
checked.

## The recorded exercise

The person in the exercise is from "Exercise: A Video from the National Institute on
Aging", which the institute published around 2000. The Internet Archive has it under
`TheVistaGroup-ExerciseAVideofromtheNationalInstituteonAging2000s`. The app followed
this footage in place of a camera, so the count, the ring, the report, and the score are
the app's own results for it. The footage was cropped, enlarged, and cleaned of noise, and
nothing else about it was changed.

The credits name the National Institute on Aging, which presented the film, and Vilsack
Productions, which produced it. The institute asks for credit, and the demonstration gives
it below the phone.

The demonstration beside this person in the report is one of the app's own clips. It comes from
the same institute and shows a different person. In the recording, each repetition starts
together with the demonstration, as it does in the app.
