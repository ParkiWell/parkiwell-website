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
  /** The picture that stands for the page in the sitemap. */
  picture: Picture;
};

export const features = {
  coach: {
    path: "/features/motion-coach",
    label: "Motion Coach",
    link: "Explore Motion Coach",
    title: "Motion Coach",
    description:
      "Follow Parkinson's exercises in front of your phone. Motion Coach counts repetitions and gives feedback, and your video is never uploaded.",
    picture: pictures.live,
  },
  medications: {
    path: "/features/medication-reminders",
    label: "Medications",
    link: "Learn about medication reminders",
    title: "Medication Reminders",
    description:
      "Set reminders for Parkinson's medications, record each dose as taken or skipped, and look back at your dose history. No account needed.",
    picture: pictures.doses,
  },
  symptoms: {
    path: "/features/symptom-tracking",
    label: "Symptoms",
    link: "Explore symptom tracking",
    title: "Symptom Tracking",
    description:
      "Log Parkinson's symptoms with severity and notes, follow one symptom over time, and choose what to include in a summary for your care team.",
    picture: pictures.trend,
  },
  practice: {
    path: "/features/speech-movement-practice",
    label: "Practice",
    link: "See how practice works",
    title: "Speech and Movement",
    description:
      "Follow speech and movement videos for people with Parkinson's, set optional weekly goals, and keep a history of the sessions you complete.",
    picture: pictures.calendar,
  },
} as const satisfies Record<string, Feature>;

export type FeatureName = keyof typeof features;
