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
  | "community"
  | "profile";

export type Level = 1 | 2 | 3 | 4 | 5;

export type Demo = {
  /** The pages that were opened, from the tab to the one on the screen. */
  path: readonly [Page, ...Page[]];
  dose: "due" | "taken" | "skipped";
  /** The severity chosen in the form, before it is saved. */
  draft: Level | null;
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
  | { type: "open"; page: Page; draft?: Level }
  | { type: "back" }
  | { type: "take" }
  | { type: "skip" }
  | { type: "undo-dose" }
  | { type: "rate"; level: Level }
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
  symptom: null,
  notice: null,
  message: null,
  entrance: null,
});

const parentOf = (path: Demo["path"]): Demo["path"] =>
  path.length > 1 ? (path.slice(0, -1) as [Page, ...Page[]]) : path;

export function step(demo: Demo, act: Act): Demo {
  // Moving to another page ends the confirmation on Home and leaves the form.
  const moved = { ...demo, notice: null, message: null, draft: null } as const;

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
          ? "Dose recorded as taken at 11:06 AM."
          : "Dose marked as skipped.",
        entrance: "fade",
      };
    }
    case "undo-dose":
      return { ...moved, dose: "due", message: "Dose record cleared.", entrance: "fade" };
    case "rate":
      return {
        ...moved,
        draft: act.level,
        message: demo.draft
          ? `${severities[act.level - 1]} selected. Select Save symptom to log it.`
          : `Tremor selected. ${CHOOSE_SEVERITY}`,
        entrance: "fade",
      };
    case "save":
      if (!demo.draft) return demo;
      return {
        ...demo,
        path: parentOf(demo.path),
        symptom: demo.draft,
        draft: null,
        notice: "symptom",
        message: `Tremor logged as ${severities[demo.draft - 1].toLowerCase()}.${
          parentOf(demo.path).at(-1) === "home"
            ? " See it in Health, under Symptoms."
            : ""
        }`,
        entrance: "fade",
      };
    case "undo-symptom":
      return { ...moved, symptom: null, message: "Symptom entry removed.", entrance: "fade" };
    case "outside":
      return { ...demo, message: act.message, entrance: null };
    case "task":
      return begin(demo, act.task);
    case "reset":
      return { ...act.to, message: "Demo restarted.", entrance: "fade" };
  }
}

/** Go to the start of a task, and keep what was recorded so far. */
function begin(demo: Demo, task: Task): Demo {
  if (task === "dose")
    return step({ ...demo, path: ["home"], draft: null }, { type: "take" });
  if (task === "symptom")
    return {
      ...demo,
      path: ["home", "log"],
      draft: 2,
      notice: null,
      message: CHOOSE_SEVERITY,
      entrance: "push",
    };
  return {
    ...demo,
    path: ["practice", "motion-coach"],
    draft: null,
    notice: null,
    message: "Select Start exercise to watch the Motion Coach demo.",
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
  | `log-${Level}`
  | "practice"
  | "practice-history"
  | "motion-coach"
  | "community"
  | "profile";

/** The capture that shows this state. */
export function screenOf({ path, dose, draft, symptom, notice }: Demo): ScreenName {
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
      return draft ? `log-${draft}` : "log";
    case "history":
      return "practice-history";
    default:
      return page;
  }
}
