import { pictures, type Picture } from "@/lib/pictures";

/*
 * What every page needs to know about the four features. Their own text is in
 * `src/app/features`. Every statement was checked against the app. When the app
 * changes, compare the text with README.md and docs/COPY_GUIDE.md in its
 * repository.
 */
export type Feature = {
  path: `/features/${string}`;
  /** The short name, in breadcrumbs. */
  label: string;
  /** What a link to the page says. */
  link: string;
  title: string;
  description: string;
  /** A picture from the page, for the sitemap. */
  picture: Picture;
};

export const features = {
  coach: {
    path: "/features/motion-coach",
    label: "Motion Coach",
    link: "How Motion Coach works",
    title: "Motion Coach",
    description:
      "Motion Coach uses your phone's camera to count repetitions and give feedback on your movement during seated and standing exercises.",
    picture: pictures["exercise-peak"],
  },
  medications: {
    path: "/features/medication-reminders",
    label: "Medications",
    link: "How medication tracking works",
    title: "Medication Reminders and Dose History",
    description:
      "Set up a medication schedule, get reminders at each scheduled time, and keep a history of the doses you record as taken or skipped.",
    picture: pictures.doses,
  },
  symptoms: {
    path: "/features/symptom-tracking",
    label: "Symptoms",
    link: "How symptom tracking works",
    title: "Symptom Tracking and Health Summaries",
    description:
      "Record Parkinson's symptoms with a severity rating and notes, review how they change over time, and prepare a summary for an appointment.",
    picture: pictures.trend,
  },
  practice: {
    path: "/features/speech-movement-practice",
    label: "Practice",
    link: "Compare ways to practice",
    title: "Movement and Speech Practice",
    description:
      "Compare guided videos, Motion Coach exercises, and Motion Coach routines, and see how completed sessions count toward a weekly goal.",
    picture: pictures.calendar,
  },
} as const satisfies Record<string, Feature>;

export type FeatureName = keyof typeof features;
