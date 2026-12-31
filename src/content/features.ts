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
      "Follow a guided exercise while your phone counts repetitions and gives live feedback. Video is processed on your device and never uploaded.",
    picture: pictures["exercise-peak"],
  },
  medications: {
    path: "/features/medication-reminders",
    label: "Medications",
    link: "How medication reminders work",
    title: "Medication Reminders",
    description:
      "Set reminders for Parkinson's medications, record each dose as taken or skipped, and look back at your dose history. No account needed.",
    picture: pictures.doses,
  },
  symptoms: {
    path: "/features/symptom-tracking",
    label: "Symptoms",
    link: "How symptom tracking works",
    title: "Symptom Tracking",
    description:
      "Log Parkinson's symptoms with their severity and notes, see how a symptom changes over time, and choose what to share with your care team.",
    picture: pictures.trend,
  },
  practice: {
    path: "/features/speech-movement-practice",
    label: "Practice",
    link: "Compare ways to practice",
    title: "Movement and Speech",
    description:
      "Compare guided videos, Motion Coach exercises, and routines, then look back at the sessions you complete. Weekly goals are optional.",
    picture: pictures.calendar,
  },
} as const satisfies Record<string, Feature>;

export type FeatureName = keyof typeof features;
