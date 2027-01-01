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
      ["Home", 161, "home"],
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
  at: [120, 264, 180, 170],
  act: { type: "back" },
};

/** The Motion Coach card, which has two buttons side by side. */
const coachCard = (y: number): Spot[] => [
  {
    label: "View exercise",
    at: [346, y, 478, 168],
    act: { type: "open", page: "exercise" },
  },
  {
    label: "All exercises",
    at: [860, y, 420, 168],
    act: { type: "open", page: "motion-coach" },
  },
];

const logSymptoms = (y: number): Spot => ({
  label: "Log symptoms",
  at: [229, y, 337, 336],
  act: { type: "open", page: "log" },
});

/** The two buttons of a dose that is due. */
const dueDose = (y: number): Spot[] => [
  { label: "Mark as taken", at: [380, y, 544, 168], act: { type: "take" } },
  {
    label: "Other options",
    at: [886, y, 440, 168],
    act: { type: "open", page: "dose-sheet" },
  },
];

const undoDose: Spot = {
  label: "Undo",
  at: [963, 486, 274, 150],
  act: { type: "undo-dose" },
};

/** The message above the tab bar after a symptom was saved. */
const undoSymptom: Spot = {
  label: "Undo symptom entry",
  at: [1021, 2181, 200, 130],
  act: { type: "undo-symptom" },
};

/** Home while a dose is due, right after it was recorded, and later. */
const dueSpots: Spot[] = [
  ...dueDose(756),
  ...coachCard(1417),
  logSymptoms(1766),
  ...tabs("Home"),
];
const confirmedSpots: Spot[] = [
  undoDose,
  ...coachCard(1417),
  logSymptoms(1766),
  ...tabs("Home"),
];
const doneSpots: Spot[] = [
  ...coachCard(1075),
  logSymptoms(1424),
  ...tabs("Home"),
];

const medications: Spot = {
  label: "Medications",
  at: [331, 426, 540, 150],
  act: { type: "tab", page: "health" },
};
const symptoms: Spot = {
  label: "Symptoms",
  at: [874, 426, 540, 150],
  act: { type: "tab", page: "symptoms" },
};

/** The Symptoms view. Its content moves up when no dose is due. */
const symptomsView = (y: number): Spot[] => [
  medications,
  {
    label: "Tremor",
    at: [229, y, 337, 150],
    act: { type: "open", page: "log", draft: "unrated" },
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

/** How the app describes each level. */
export const meanings = [
  "Barely noticeable",
  "Noticeable, but has little effect on daily activities",
  "Has some effect on daily activities",
  "Makes daily activities significantly harder",
  "Makes some daily activities extremely difficult or impossible",
] as const;

export const CHOOSE_SEVERITY =
  "Choose how severe the tremor is, then select Save symptom.";
const TREMOR_ONLY =
  "This demo only includes tremor. Choose Tremor to continue.";

const save: Spot = {
  label: "Save symptom",
  at: [603, 2436, 1086, 168],
  act: { type: "save" },
};

/** The open list of severities, with the middle of its first row. */
const levelsFrom = (y: number, chosen?: Level): Spot[] =>
  severities.map((name, index) => ({
    label: index + 1 === chosen ? `${name}, selected` : name,
    at: [603, y + index * 192, 1014, 162],
    act: { type: "rate", level: (index + 1) as Level },
  }));

/**
 * The form once the tremor has a severity. The list is folded then, and its row
 * is taller for a level whose meaning needs two lines.
 */
const rated = (level: Level): Screen => ({
  title: "Log symptoms",
  picture: pictures[`app-log-${level}`],
  alt: `The Log symptoms screen. Tremor is rated as ${severities[level - 1].toLowerCase()}, with the time set to now and an empty field for notes.`,
  spots: [
    back,
    {
      label: "Change the severity",
      at:
        level === 1 || level === 3
          ? [603, 988, 1086, 268]
          : [603, 1018, 1086, 326],
      act: { type: "open-list" },
    },
    save,
  ],
  hint: "Select Save symptom to add the tremor to your history.",
});

/** The same list, opened again to change the severity. */
const rerating = (level: Level): Screen => ({
  title: "Log symptoms",
  picture: pictures[`app-rate-${level}`],
  alt: `The list of severities in the Log symptoms screen, from very mild to very severe, with ${severities[level - 1].toLowerCase()} selected.`,
  spots: [back, ...levelsFrom(1104, level), save],
  hint: CHOOSE_SEVERITY,
});

/** The sheet has the same buttons wherever it opens. */
const doseSheet = (picture: Screen["picture"]): Screen => ({
  title: "Options for the dose",
  picture,
  alt: "The options for the 9:30 AM dose of Carbidopa-Levodopa: mark as taken, record a different time, mark as skipped, or view all medications.",
  spots: [
    { label: "Close", at: [1074, 1408, 170, 170], act: { type: "back" } },
    {
      label: "Mark as taken",
      at: [603, 1800, 1086, 168],
      act: { type: "take" },
    },
    {
      label: "Mark as skipped",
      at: [603, 2208, 1086, 168],
      act: { type: "skip" },
    },
  ],
});

export const screens: Record<ScreenName, Screen> = {
  home: {
    title: "Home",
    picture: pictures["app-home"],
    alt: "The Home screen of ParkiWell. A dose of Carbidopa-Levodopa is due, with a suggested Motion Coach exercise and buttons for logging symptoms and watching videos below it.",
    spots: dueSpots,
  },
  "home-saved": {
    title: "Home, symptom saved",
    picture: pictures["app-home-saved"],
    alt: "Home with the message “Tremor saved” and a button to undo it.",
    spots: [undoSymptom, ...dueSpots],
  },
  "home-taken": {
    title: "Home, dose recorded as taken",
    picture: pictures["app-home-taken"],
    alt: "Home after the dose was recorded as taken, with a button to undo it and the next dose at 1:00 PM.",
    spots: confirmedSpots,
  },
  "home-skipped": {
    title: "Home, dose recorded as skipped",
    picture: pictures["app-home-skipped"],
    alt: "Home after the dose was recorded as skipped, with a button to undo it and the next dose at 1:00 PM.",
    spots: confirmedSpots,
  },
  "home-taken-next": {
    title: "Home",
    picture: pictures["app-home-taken-next"],
    alt: "Home with the next dose at 1:00 PM at the top. Today’s list shows the 9:30 AM dose as taken.",
    spots: doneSpots,
  },
  "home-skipped-next": {
    title: "Home",
    picture: pictures["app-home-skipped-next"],
    alt: "Home with the next dose at 1:00 PM at the top. Today’s list shows the 9:30 AM dose as skipped.",
    spots: doneSpots,
  },
  "home-taken-saved": {
    title: "Home, symptom saved",
    picture: pictures["app-home-taken-saved"],
    alt: "Home with the next dose at 1:00 PM, the message “Tremor saved”, and a button to undo it.",
    spots: [undoSymptom, ...doneSpots],
  },
  "home-skipped-saved": {
    title: "Home, symptom saved",
    picture: pictures["app-home-skipped-saved"],
    alt: "Home with the next dose at 1:00 PM, the message “Tremor saved”, and a button to undo it.",
    spots: [undoSymptom, ...doneSpots],
  },
  "dose-sheet": doseSheet(pictures["app-dose-sheet"]),
  "health-sheet": doseSheet(pictures["app-health-sheet"]),
  health: {
    title: "Health, medications",
    picture: pictures["app-health"],
    alt: "Medications in the Health tab. The dose that is due is at the top, and the list of today’s medications below it shows which ones are recorded.",
    spots: [symptoms, ...dueDose(948), ...tabs("Health")],
  },
  "health-taken": {
    title: "Health, dose recorded as taken",
    picture: pictures["app-health-taken"],
    alt: "Today’s medications in the Health tab, with the 9:30 AM dose recorded as taken.",
    spots: [symptoms, ...tabs("Health")],
  },
  "health-skipped": {
    title: "Health, dose recorded as skipped",
    picture: pictures["app-health-skipped"],
    alt: "Today’s medications in the Health tab, with the 9:30 AM dose recorded as skipped.",
    spots: [symptoms, ...tabs("Health")],
  },
  "symptoms-due": {
    title: "Health, symptoms",
    picture: pictures["app-symptoms-due"],
    alt: "Symptoms in the Health tab. A note says that one dose is still to be recorded. Below it are buttons for common symptoms and the most recent entries.",
    spots: symptomsView(1044),
  },
  "symptoms-due-saved": {
    title: "Health, symptoms",
    picture: pictures["app-symptoms-due-saved"],
    alt: "Symptoms in the Health tab. The tremor that was just saved is the first of the recent entries.",
    spots: symptomsView(1044),
  },
  "symptoms-done": {
    title: "Health, symptoms",
    picture: pictures["app-symptoms-done"],
    alt: "Symptoms in the Health tab, with buttons for common symptoms and the most recent entries.",
    spots: symptomsView(732),
  },
  "symptoms-done-saved": {
    title: "Health, symptoms",
    picture: pictures["app-symptoms-done-saved"],
    alt: "Symptoms in the Health tab. The tremor that was just saved is the first of the recent entries.",
    spots: symptomsView(732),
  },
  log: {
    title: "Log symptoms",
    picture: pictures["app-log"],
    alt: "The Log symptoms screen, with nine common symptoms, a custom one for handwriting, and a button to add your own. Below them are the time and an empty field for notes.",
    spots: [
      back,
      {
        label: "Tremor",
        at: [229, 618, 337, 150],
        act: { type: "choose-tremor" },
      },
    ],
    hint: TREMOR_ONLY,
  },
  "log-unrated": {
    title: "Log symptoms",
    picture: pictures["app-log-unrated"],
    alt: "The Log symptoms screen with tremor chosen and five severities to choose from, from very mild to very severe.",
    spots: [back, ...levelsFrom(1149), save],
    hint: CHOOSE_SEVERITY,
  },
  "log-1": rated(1),
  "log-2": rated(2),
  "log-3": rated(3),
  "log-4": rated(4),
  "log-5": rated(5),
  "rate-1": rerating(1),
  "rate-2": rerating(2),
  "rate-3": rerating(3),
  "rate-4": rerating(4),
  "rate-5": rerating(5),
  practice: {
    title: "Practice",
    picture: pictures["app-practice"],
    alt: "The Practice tab, with a suggested exercise, this week’s goals, and a list of exercises and videos.",
    spots: [
      {
        label: "History",
        at: [874, 426, 540, 150],
        act: { type: "tab", page: "history" },
      },
      {
        label: "View exercise",
        at: [603, 1028, 990, 168],
        act: { type: "open", page: "exercise" },
      },
      {
        label: "Motion Coach exercises",
        at: [603, 2245, 1086, 170],
        act: { type: "open", page: "motion-coach" },
      },
      ...tabs("Practice"),
    ],
  },
  "practice-history": {
    title: "Practice, history",
    picture: pictures["app-practice-history"],
    alt: "The history in the Practice tab. A calendar marks 12 practice days in the last four weeks.",
    spots: [
      {
        label: "Plan",
        at: [331, 426, 540, 150],
        act: { type: "tab", page: "practice" },
      },
      ...tabs("Practice"),
    ],
  },
  "motion-coach": {
    title: "Motion Coach",
    picture: pictures["app-motion-coach"],
    alt: "The Motion Coach screen, with arm raises as the suggested exercise and earlier results below it.",
    spots: [
      back,
      {
        label: "Start with the camera",
        at: [603, 1428, 966, 168],
        leadsTo: "motion-coach",
      },
      {
        label: "View exercise",
        at: [603, 1584, 966, 140],
        act: { type: "open", page: "exercise" },
      },
    ],
    hint: "Select View exercise to see arm raises.",
  },
  exercise: {
    title: "Arm raises",
    picture: pictures["app-exercise"],
    alt: "The page for arm raises, with a moving demonstration, short instructions, and buttons to start with or without the camera.",
    spots: [
      { ...back, at: [120, 282, 180, 170] },
      {
        label: "Start with the camera",
        at: [603, 2244, 1086, 168],
        leadsTo: "motion-coach",
      },
    ],
    hint: "Select Start with the camera to watch a recorded exercise.",
  },
  community: {
    title: "Community",
    picture: pictures["app-community"],
    alt: "Resources in the Community tab, with the Parkinson’s Foundation Helpline, the 988 crisis line, and a link to find a specialist.",
    spots: tabs("Community"),
  },
  profile: {
    title: "Profile",
    picture: pictures["app-profile"],
    alt: "The Profile tab. A note says that records are stored only on this device, with a button to export a backup file. The Home screen, weekly goals, and preferences are below it.",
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
const ENTRY = { due: 1664, done: 1352 } as const;
