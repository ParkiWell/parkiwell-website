import { pictures } from "@/lib/pictures";
import type { Act, Level, ScreenName } from "@/lib/demo";

/*
 * The app's screens and the buttons on them. Every picture is a capture of the
 * running app. Positions are in the pixels of a capture, as the middle of the
 * button and its size.
 */
export const CAPTURE = { width: 1206, height: 2622 } as const;

type Box = readonly [x: number, y: number, width: number, height: number];

export type Spot = {
  label: string;
  at: Box;
  /** What the button does, or a section of the page that it leads to. */
  act?: Act;
  /** Whether this choice is the selected one. */
  isPressed?: boolean;
  leadsTo?: "motion-coach";
};

type Screen = {
  title: string;
  picture: (typeof pictures)[keyof typeof pictures];
  alt: string;
  spots: readonly Spot[];
  /** What to say about a press on a part that the demonstration leaves out. */
  hint?: string;
};

const tabs = (current: string): Spot[] =>
  (
    [
      ["Home", 146, "home"],
      ["Health", 382, "health"],
      ["Practice", 603, "practice"],
      ["Community", 824, "community"],
      ["Profile", 1045, "profile"],
    ] as const
  )
    .filter(([label]) => label !== current)
    .map(([label, x, page]) => ({
      label,
      at: [x, 2442, 214, 200],
      act: { type: "tab", page },
    }));

const back: Spot = {
  label: "Back",
  at: [125, 282, 180, 170],
  act: { type: "back" },
};

const exercise = (y: number): Spot => ({
  label: "Choose an exercise",
  at: [603, y, 990, 168],
  act: { type: "open", page: "motion-coach" },
});

const logSymptom = (y: number): Spot => ({
  label: "Log a symptom",
  at: [231, y, 330, 330],
  act: { type: "open", page: "log" },
});

const take = (y: number): Spot => ({
  label: "Mark as taken",
  at: [603, y, 966, 168],
  act: { type: "take" },
});

const otherWays = (y: number): Spot => ({
  label: "Taken earlier or skipped",
  at: [603, y, 966, 150],
  act: { type: "open", page: "dose-sheet" },
});

const undoDose: Spot = {
  label: "Undo",
  at: [603, 793, 966, 168],
  act: { type: "undo-dose" },
};

/** The message above the tab bar after a symptom was saved. */
const undoSymptom: Spot = {
  label: "Undo symptom entry",
  at: [1021, 2181, 200, 130],
  act: { type: "undo-symptom" },
};

/** Home while a dose is due, and Home once it has been recorded. */
const dueSpots: Spot[] = [
  take(951),
  otherWays(1132),
  exercise(1703),
  logSymptom(2050),
  ...tabs("Home"),
];
const doneSpots: Spot[] = [exercise(1092), logSymptom(1436), ...tabs("Home")];

const medications: Spot = {
  label: "Medications",
  at: [338, 504, 530, 140],
  act: { type: "tab", page: "health" },
};
const symptoms: Spot = {
  label: "Symptoms",
  at: [868, 504, 530, 140],
  act: { type: "tab", page: "symptoms" },
};

/** The Symptoms view. Its content moves up when no dose is due. */
const symptomsView = (y: number): Spot[] => [
  medications,
  {
    label: "Tremor",
    at: [229, y, 340, 168],
    act: { type: "open", page: "log", draft: 2 },
  },
  ...tabs("Health"),
];

export const severities = [
  "Very mild",
  "Mild",
  "Moderate",
  "Severe",
  "Very severe",
] as const;

/** What the app says below the list about each level. */
export const meanings = [
  "Barely noticeable.",
  "Noticeable but easy to ignore.",
  "Hard to ignore.",
  "Disruptive to daily activities.",
  "Severe enough to prevent daily activities.",
] as const;

export const CHOOSE_SEVERITY =
  "Choose how severe the tremor is, then select Save symptom.";
const TREMOR_ONLY = "This demo only includes tremor. Choose Tremor to continue.";

/** The severity list, once a symptom has been chosen. */
const severity = (level: Level): Screen => ({
  title: "Log a symptom",
  picture: pictures[`app-log-${level}`],
  alt: `The Log a symptom screen. Five severity levels run from very mild to very severe, and ${severities[level - 1].toLowerCase()} is selected: ${meanings[level - 1]}`,
  spots: [
    back,
    ...severities.map(
      (label, index): Spot => ({
        label,
        at: [603, 1264 + index * 187.3, 1086, 168],
        act: { type: "rate", level: (index + 1) as Level },
        isPressed: index + 1 === level,
      }),
    ),
    {
      label: "Save symptom",
      at: [603, 2436, 1086, 168],
      act: { type: "save" },
    },
  ],
  hint: CHOOSE_SEVERITY,
});

/** The sheet has the same buttons wherever it opens. */
const doseSheet = (picture: Screen["picture"]): Screen => ({
  title: "Ways to record a dose",
  picture,
  alt: "A sheet with three ways to record the dose: mark as taken, taken at another time, and mark as skipped.",
  spots: [
    { label: "Close", at: [1072, 1378, 170, 170], act: { type: "back" } },
    { label: "Mark as taken", at: [603, 1786, 1086, 168], act: { type: "take" } },
    { label: "Mark as skipped", at: [603, 2195, 1086, 168], act: { type: "skip" } },
  ],
});

export const screens: Record<ScreenName, Screen> = {
  home: {
    title: "Home",
    picture: pictures["app-home"],
    alt: "Home in ParkiWell. A dose of Carbidopa-Levodopa is ready to record, with Motion Coach and shortcuts for symptoms and videos below it.",
    spots: dueSpots,
  },
  "home-saved": {
    title: "Home, symptom logged",
    picture: pictures["app-home-saved"],
    alt: "Home after a symptom was saved. A message says “Tremor logged” and offers Undo.",
    spots: [undoSymptom, ...dueSpots],
  },
  "home-taken": {
    title: "Home, dose recorded",
    picture: pictures["app-home-taken"],
    alt: "Home after the dose was recorded. It shows the time it was taken, an Undo button, and the next dose at 3:00 PM.",
    spots: [undoDose, exercise(1701), logSymptom(2045), ...tabs("Home")],
  },
  "home-skipped": {
    title: "Home, dose skipped",
    picture: pictures["app-home-skipped"],
    alt: "Home after the dose was marked as skipped, with an Undo button and the next dose at 3:00 PM.",
    spots: [undoDose, exercise(1701), logSymptom(2045), ...tabs("Home")],
  },
  "home-taken-next": {
    title: "Home",
    picture: pictures["app-home-taken-next"],
    alt: "Home with the next dose at 3:00 PM. Today’s list shows the dose that was taken at 11:06 AM.",
    spots: doneSpots,
  },
  "home-skipped-next": {
    title: "Home",
    picture: pictures["app-home-skipped-next"],
    alt: "Home with the next dose at 3:00 PM. Today’s list shows the 11:00 AM dose as skipped.",
    spots: doneSpots,
  },
  "home-taken-saved": {
    title: "Home, symptom logged",
    picture: pictures["app-home-taken-saved"],
    alt: "Home after a dose was taken and a symptom was saved. A message says “Tremor logged” and offers Undo.",
    spots: [undoSymptom, ...doneSpots],
  },
  "home-skipped-saved": {
    title: "Home, symptom logged",
    picture: pictures["app-home-skipped-saved"],
    alt: "Home after a dose was skipped and a symptom was saved. A message says “Tremor logged” and offers Undo.",
    spots: [undoSymptom, ...doneSpots],
  },
  "dose-sheet": doseSheet(pictures["app-dose-sheet"]),
  "health-sheet": doseSheet(pictures["app-health-sheet"]),
  health: {
    title: "Health, medications",
    picture: pictures["app-health"],
    alt: "The Health tab. The dose to record is at the top, and today’s medications are listed below it with the times they were taken.",
    spots: [symptoms, take(1215), otherWays(1396), ...tabs("Health")],
  },
  "health-taken": {
    title: "Health, dose recorded",
    picture: pictures["app-health-taken"],
    alt: "The Health tab after the dose was taken at 11:06 AM.",
    spots: [symptoms, ...tabs("Health")],
  },
  "health-skipped": {
    title: "Health, dose skipped",
    picture: pictures["app-health-skipped"],
    alt: "The Health tab after the 11:00 AM dose was marked as skipped.",
    spots: [symptoms, ...tabs("Health")],
  },
  "symptoms-due": {
    title: "Health, symptoms",
    picture: pictures["app-symptoms-due"],
    alt: "The Symptoms view of the Health tab, with the dose to record at the top, buttons to log a symptom, and the most recent entries.",
    spots: symptomsView(1228),
  },
  "symptoms-due-saved": {
    title: "Health, symptoms",
    picture: pictures["app-symptoms-due-saved"],
    alt: "The Symptoms view of the Health tab. The tremor that was just logged is the first of the recent entries.",
    spots: symptomsView(1228),
  },
  "symptoms-done": {
    title: "Health, symptoms",
    picture: pictures["app-symptoms-done"],
    alt: "The Symptoms view of the Health tab, with buttons to log a symptom and the most recent entries.",
    spots: symptomsView(916),
  },
  "symptoms-done-saved": {
    title: "Health, symptoms",
    picture: pictures["app-symptoms-done-saved"],
    alt: "The Symptoms view of the Health tab. The tremor that was just logged is the first of the recent entries.",
    spots: symptomsView(916),
  },
  log: {
    title: "Log a symptom",
    picture: pictures["app-log"],
    alt: "The Log a symptom screen, with common symptoms, one custom symptom, an Other button, and five severity levels.",
    spots: [
      back,
      { label: "Tremor", at: [229, 628, 340, 168], act: { type: "rate", level: 2 } },
    ],
    hint: TREMOR_ONLY,
  },
  "log-1": severity(1),
  "log-2": severity(2),
  "log-3": severity(3),
  "log-4": severity(4),
  "log-5": severity(5),
  practice: {
    title: "Practice",
    picture: pictures["app-practice"],
    alt: "The Practice tab, with Motion Coach at the top and links to exercises, routines, movement videos, and speech videos.",
    spots: [
      {
        label: "History",
        at: [868, 504, 530, 140],
        act: { type: "tab", page: "history" },
      },
      exercise(1116),
      {
        label: "Motion Coach exercises",
        at: [603, 1541, 1086, 190],
        act: { type: "open", page: "motion-coach" },
      },
      ...tabs("Practice"),
    ],
  },
  "practice-history": {
    title: "Practice, history",
    picture: pictures["app-practice-history"],
    alt: "The History view of the Practice tab. A calendar marks seven practice days in the last four weeks.",
    spots: [
      {
        label: "Plan",
        at: [338, 504, 530, 140],
        act: { type: "tab", page: "practice" },
      },
      ...tabs("Practice"),
    ],
  },
  "motion-coach": {
    title: "Motion Coach",
    picture: pictures["app-motion-coach"],
    alt: "The Motion Coach screen, with arm raises as the suggested exercise and lists of seated and standing exercises.",
    spots: [
      back,
      { label: "Start exercise", at: [603, 1488, 966, 168], leadsTo: "motion-coach" },
    ],
  },
  community: {
    title: "Community",
    picture: pictures["app-community"],
    alt: "The Community tab without an account. It explains why posts need an account, and shows urgent help and helplines.",
    spots: tabs("Community"),
  },
  profile: {
    title: "Profile",
    picture: pictures["app-profile"],
    alt: "The Profile tab, with goals, medication reminders, and appearance.",
    spots: tabs("Profile"),
  },
};

/**
 * The first of the recent entries, for a severity other than the one in the
 * capture. Each strip is as wide as the screen and covers the same row.
 */
export const entryRow = (level: Exclude<Level, 2>, isDue: boolean) => ({
  picture: pictures[`entry-${level}-${isDue ? "due" : "done"}`],
  top: isDue ? ENTRY.due : ENTRY.done,
});

/** The top of that row in each view, the same as in scripts/pictures.mjs. */
const ENTRY = { due: 1716, done: 1404 } as const;
