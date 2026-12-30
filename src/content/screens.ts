import { pictures } from "@/lib/pictures";

/*
 * The app's screens and the buttons on them. Every picture is a capture of the
 * running app, and every button leads to the screen that the app shows after
 * the same press. Positions are in the pixels of a capture, as the middle of
 * the button and its size.
 */
export const CAPTURE = { width: 1206, height: 2622 } as const;

export type ScreenName = keyof typeof screens;

export type Spot = {
  label: string;
  at: readonly [x: number, y: number, width: number, height: number];
  to: string;
  /** Slide the next screen in from the right, as the app does for a new page. */
  push?: boolean;
  /** Record the dose on Home, or take the record back. */
  dose?: "taken" | "undone";
};

type Screen = {
  title: string;
  picture: (typeof pictures)[keyof typeof pictures];
  alt: string;
  spots: readonly Spot[];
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
    .map(([label, x, to]) => ({ label, at: [x, 2442, 214, 200], to }));

const back = (to: string): Spot => ({
  label: "Back",
  at: [125, 282, 180, 170],
  to,
});

const severities = [
  "Very mild",
  "Mild",
  "Moderate",
  "Severe",
  "Very severe",
] as const;

/** The severity list, once a symptom has been chosen. */
const severity = (chosen: number): Screen => ({
  title: "Log a symptom",
  picture: pictures[`app-log-${(chosen + 1) as 1 | 2 | 3 | 4 | 5}`],
  alt: `The Log a symptom screen. Five severity levels run from very mild to very severe, and ${severities[chosen].toLowerCase()} is selected.`,
  spots: [
    back("home"),
    ...severities.map((label, index): Spot => ({
      label,
      at: [603, 1264 + index * 187.3, 1086, 168],
      to: `log-${index + 1}`,
    })),
    { label: "Save symptom", at: [603, 2436, 1086, 168], to: "home-saved" },
  ],
});

const symptomSpots: Spot[] = [
  { label: "Medications", at: [338, 504, 530, 140], to: "health" },
  { label: "Tremor", at: [229, 1228, 340, 168], to: "log-2", push: true },
  ...tabs("Health"),
];

const homeSpots: Spot[] = [
  { label: "Log a symptom", at: [231, 2050, 330, 330], to: "log", push: true },
  {
    label: "Choose an exercise",
    at: [603, 1703, 990, 168],
    to: "motion-coach",
    push: true,
  },
  ...tabs("Home"),
];

export const screens = {
  home: {
    title: "Home",
    picture: pictures["app-home"],
    alt: "ParkiWell on a phone. Home shows a dose of Carbidopa-Levodopa that is ready to record, with Motion Coach and shortcuts for symptoms and videos below it.",
    spots: [
      {
        label: "Mark as taken",
        at: [603, 951, 966, 168],
        to: "home-taken",
        dose: "taken",
      },
      {
        label: "Taken earlier or skipped",
        at: [603, 1132, 966, 150],
        to: "dose-sheet",
      },
      ...homeSpots,
    ],
  },
  "home-taken": {
    title: "Home, dose recorded",
    picture: pictures["app-home-taken"],
    alt: "Home after the dose was recorded. It shows the time it was taken, an Undo button, and the next dose at 3:00 PM.",
    spots: [
      { label: "Undo", at: [603, 789, 966, 168], to: "home", dose: "undone" },
      ...homeSpots,
    ],
  },
  "home-saved": {
    title: "Home, symptom saved",
    picture: pictures["app-home-saved"],
    alt: "Home after a symptom was saved, with a message that confirms it.",
    spots: homeSpots,
  },
  "dose-sheet": {
    title: "Ways to record a dose",
    picture: pictures["app-dose-sheet"],
    alt: "A sheet with three ways to record the dose: mark as taken, taken at another time, and mark as skipped.",
    spots: [
      { label: "Close", at: [1072, 1378, 170, 170], to: "home" },
      {
        label: "Mark as taken",
        at: [603, 1786, 1086, 168],
        to: "home-taken",
        dose: "taken",
      },
    ],
  },
  health: {
    title: "Health, medications",
    picture: pictures["app-health"],
    alt: "The Health tab. The dose that is due is at the top, and today's medications are listed below it with the times they were taken.",
    spots: [
      { label: "Symptoms", at: [868, 504, 530, 140], to: "health-symptoms" },
      {
        label: "Mark as taken",
        at: [603, 1215, 966, 168],
        to: "health-taken",
        dose: "taken",
      },
      ...tabs("Health"),
    ],
  },
  "health-taken": {
    title: "Health, dose recorded",
    picture: pictures["app-health-taken"],
    alt: "The Health tab after the dose was recorded.",
    spots: [
      { label: "Symptoms", at: [868, 504, 530, 140], to: "health-symptoms" },
      ...tabs("Health"),
    ],
  },
  "health-symptoms": {
    title: "Health, symptoms",
    picture: pictures["app-health-symptoms"],
    alt: "The Symptoms view of the Health tab, with buttons to log a symptom and the three most recent entries.",
    spots: symptomSpots,
  },
  "health-symptoms-taken": {
    title: "Health, symptoms",
    picture: pictures["app-health-symptoms-taken"],
    alt: "The Symptoms view of the Health tab, with buttons to log a symptom and the most recent entries.",
    spots: symptomSpots.map((spot) =>
      spot.label === "Tremor"
        ? { ...spot, at: [229, 916, 340, 168] as const }
        : spot,
    ),
  },
  log: {
    title: "Log a symptom",
    picture: pictures["app-log"],
    alt: "The Log a symptom screen, with eleven symptoms to choose from and five severity levels.",
    spots: [
      back("home"),
      { label: "Tremor", at: [229, 628, 340, 168], to: "log-2" },
    ],
  },
  "log-1": severity(0),
  "log-2": severity(1),
  "log-3": severity(2),
  "log-4": severity(3),
  "log-5": severity(4),
  practice: {
    title: "Practice",
    picture: pictures["app-practice"],
    alt: "The Practice tab, with Motion Coach at the top and links to exercises, routines, movement videos, and speech videos.",
    spots: [
      { label: "History", at: [868, 504, 530, 140], to: "practice-history" },
      {
        label: "Choose an exercise",
        at: [603, 1116, 990, 168],
        to: "motion-coach",
        push: true,
      },
      ...tabs("Practice"),
    ],
  },
  "practice-history": {
    title: "Practice, history",
    picture: pictures["app-practice-history"],
    alt: "The History view of the Practice tab. A calendar marks the days with practice in the last four weeks.",
    spots: [
      { label: "Plan", at: [338, 504, 530, 140], to: "practice" },
      ...tabs("Practice"),
    ],
  },
  "motion-coach": {
    title: "Motion Coach",
    picture: pictures["app-motion-coach"],
    alt: "The Motion Coach screen, with a suggested exercise and lists of seated and standing exercises.",
    spots: [back("practice")],
  },
  community: {
    title: "Community",
    picture: pictures["app-community"],
    alt: "The Community tab without an account. It explains why an account is needed, and shows urgent help and helplines.",
    spots: tabs("Community"),
  },
  profile: {
    title: "Profile",
    picture: pictures["app-profile"],
    alt: "The Profile tab, with goals, medication reminders, and appearance.",
    spots: tabs("Profile"),
  },
} satisfies Record<string, Screen>;

export const screenOf = (name: string): Screen =>
  screens[name as ScreenName] ?? screens.home;
