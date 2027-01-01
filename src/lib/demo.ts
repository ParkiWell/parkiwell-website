import { CHOOSE_SEVERITY, severities } from "@/content/screens";

/*
 * What a visitor has done on the interactive phone.
 *
 * The state holds facts, such as whether the dose was recorded, and
 * `screenOf` derives the picture from them. No screen stands for a record, so
 * one action can't undo another.
 */
export type Page =
  | "home"
  | "dose-sheet"
  | "health"
  | "symptoms"
  | "log"
  | "practice"
  | "history"
  | "motion-coach"
  | "exercise"
  | "community"
  | "profile";

export type Level = 1 | 2 | 3 | 4 | 5;

export type Demo = {
  /** The pages that were opened, from the tab to the one on the screen. */
  path: readonly [Page, ...Page[]];
  dose: "due" | "taken" | "skipped";
  /**
   * The severity of the tremor in the form, before it is saved. It is null
   * until Tremor is chosen, and "unrated" until it has a severity.
   */
  draft: Level | "unrated" | null;
  /** Whether the list of severities is open again after a choice. */
  isListOpen: boolean;
  /** The severity of the symptom that was saved. */
  symptom: Level | null;
  /** What Home is confirming. */
  notice: "dose" | "symptom" | null;
  /** The result of the last action, in words. */
  message: string | null;
  entrance: "push" | "fade" | null;
};

export type Act =
  | { type: "tab"; page: Page }
  | { type: "open"; page: Page; draft?: "unrated" }
  | { type: "back" }
  | { type: "take" }
  | { type: "skip" }
  | { type: "undo-dose" }
  | { type: "choose-tremor" }
  | { type: "rate"; level: Level }
  | { type: "open-list" }
  | { type: "save" }
  | { type: "undo-symptom" }
  | { type: "outside"; message: string }
  | { type: "task"; task: Task }
  | { type: "reset"; to: Demo };

export type Task = "dose" | "symptom" | "coach";

export const beginAt = (...path: Demo["path"]): Demo => ({
  path,
  dose: "due",
  draft: null,
  isListOpen: false,
  symptom: null,
  notice: null,
  message: null,
  entrance: null,
});

const parentOf = (path: Demo["path"]): Demo["path"] =>
  path.length > 1 ? (path.slice(0, -1) as [Page, ...Page[]]) : path;

export function step(demo: Demo, act: Act): Demo {
  // Moving to another page ends the confirmation on Home and leaves the form.
  const moved = {
    ...demo,
    notice: null,
    message: null,
    draft: null,
    isListOpen: false,
  } as const;

  switch (act.type) {
    case "tab":
      return { ...moved, path: [act.page], entrance: "fade" };
    case "open":
      return {
        ...moved,
        path: [...demo.path, act.page],
        draft: act.draft ?? null,
        entrance: act.page === "dose-sheet" ? "fade" : "push",
      };
    case "back":
      return { ...moved, path: parentOf(demo.path), entrance: "fade" };
    case "take":
    case "skip": {
      const isTaken = act.type === "take";
      return {
        ...demo,
        path: demo.path.at(-1) === "dose-sheet" ? parentOf(demo.path) : demo.path,
        dose: isTaken ? "taken" : "skipped",
        notice: "dose",
        message: isTaken
          ? "The 9:30 AM dose is recorded as taken."
          : "The 9:30 AM dose is recorded as skipped.",
        entrance: "fade",
      };
    }
    case "undo-dose":
      return { ...moved, dose: "due", message: "The dose record was removed.", entrance: "fade" };
    case "choose-tremor":
      return {
        ...moved,
        draft: "unrated",
        message: CHOOSE_SEVERITY,
        entrance: "fade",
      };
    case "rate":
      return {
        ...moved,
        draft: act.level,
        message: `Rated as ${severities[act.level - 1].toLowerCase()}. Select Save symptom to add it to your history.`,
        entrance: "fade",
      };
    case "open-list":
      return { ...demo, isListOpen: true, message: null, entrance: "fade" };
    case "save":
      if (!demo.draft || demo.draft === "unrated")
        return { ...demo, message: CHOOSE_SEVERITY, entrance: null };
      return {
        ...demo,
        path: parentOf(demo.path),
        symptom: demo.draft,
        draft: null,
        isListOpen: false,
        notice: "symptom",
        message: `Saved as ${severities[demo.draft - 1].toLowerCase()} tremor.${
          parentOf(demo.path).at(-1) === "home"
            ? " You can find it in Health, under Symptoms."
            : ""
        }`,
        entrance: "fade",
      };
    case "undo-symptom":
      return { ...moved, symptom: null, message: "The symptom entry was removed.", entrance: "fade" };
    case "outside":
      return { ...demo, message: act.message, entrance: null };
    case "task":
      return begin(demo, act.task);
    case "reset":
      return { ...act.to, message: "The demo is back at the start.", entrance: "fade" };
  }
}

/** Go to the start of a task, and keep what was recorded so far. */
function begin(demo: Demo, task: Task): Demo {
  if (task === "dose")
    return step(
      { ...demo, path: ["home"], draft: null, isListOpen: false },
      { type: "take" },
    );
  if (task === "symptom")
    return {
      ...demo,
      path: ["home", "log"],
      draft: "unrated",
      isListOpen: false,
      notice: null,
      message: CHOOSE_SEVERITY,
      entrance: "push",
    };
  return {
    ...demo,
    path: ["practice", "motion-coach"],
    draft: null,
    isListOpen: false,
    notice: null,
    message: "Select View exercise to see the suggested one.",
    entrance: "push",
  };
}

export type ScreenName =
  | "home"
  | `home-${"saved" | "taken" | "skipped"}`
  | `home-${"taken" | "skipped"}-${"next" | "saved"}`
  | "dose-sheet"
  | "health-sheet"
  | "health"
  | `health-${"taken" | "skipped"}`
  | `symptoms-${"due" | "done"}${"" | "-saved"}`
  | "log"
  | "log-unrated"
  | `log-${Level}`
  | `rate-${Level}`
  | "practice"
  | "practice-history"
  | "motion-coach"
  | "exercise"
  | "community"
  | "profile";

/** The capture that shows this state. */
export function screenOf({
  path,
  dose,
  draft,
  isListOpen,
  symptom,
  notice,
}: Demo): ScreenName {
  const page = path[path.length - 1];
  switch (page) {
    case "home":
      if (notice === "symptom")
        return dose === "due" ? "home-saved" : `home-${dose}-saved`;
      if (dose === "due") return "home";
      return notice === "dose" ? `home-${dose}` : `home-${dose}-next`;
    case "dose-sheet":
      // The sheet covers the page that it was opened from.
      return path.at(-2) === "health" ? "health-sheet" : "dose-sheet";
    case "health":
      return dose === "due" ? "health" : `health-${dose}`;
    case "symptoms":
      return `symptoms-${dose === "due" ? "due" : "done"}${symptom ? "-saved" : ""}`;
    case "log":
      if (draft === null) return "log";
      return isListOpen && draft !== "unrated"
        ? `rate-${draft}`
        : `log-${draft}`;
    case "history":
      return "practice-history";
    default:
      return page;
  }
}
