import { pictures, type Picture } from "@/lib/pictures";

/*
 * Every statement here was checked against the app. When the app changes,
 * compare this text with README.md and docs/COPY_GUIDE.md in its repository.
 */
type Section = {
  heading: string;
  paragraphs: readonly string[];
  /** A close-up of the app. `style` is a class from `base.css`. */
  picture?: { files: Picture; alt: string; style?: "cut" | "fade" };
};

export type Feature = {
  slug: string;
  label: string;
  summary: string;
  title: string;
  description: string;
  heading: string;
  intro: string;
  /** The phone at the top of the page. */
  picture: Picture;
  alt: string;
  /** A close-up for the overview page. Without one, it shows the phone. */
  detail?: Picture;
  sections: readonly Section[];
};

export const features: readonly Feature[] = [
  {
    slug: "motion-coach",
    label: "Motion Coach",
    summary:
      "Exercise in front of your phone. It counts repetitions and gives feedback while you move.",
    title: "Motion Coach: Parkinson's Exercises With Camera Feedback",
    description:
      "Motion Coach uses your phone's camera to count repetitions and give feedback on Parkinson's exercises. Video is processed on your phone and is never uploaded.",
    heading: "Exercise with feedback from your phone’s camera.",
    intro:
      "Stand your phone where the camera can see you and follow the guide. Motion Coach tracks your movement, counts each repetition, and tells you what to adjust.",
    picture: pictures.coach,
    alt: "Motion Coach during an exercise. A picture compares the person's arms with the guide, above the words: Reach a little farther, only if comfortable.",
    sections: [
      {
        heading: "Follow the guide",
        paragraphs: [
          "Each exercise starts with a check that the camera can see you. A moving guide then shows the exercise, and a ring around the picture fills as you reach the guide’s range. A repetition counts when you return to the start.",
          "You can choose seated or standing exercises, or a routine that combines several with a rest between them. A short tutorial with an instructor explains how it works.",
        ],
      },
      {
        heading: "Feedback you can use while you move",
        picture: {
          files: pictures.prompt,
          alt: "Motion Coach during an exercise. A drawing compares the person's arms with the guide, above the words: Reach a little farther, only if comfortable.",
        },
        paragraphs: [
          "Feedback is short, large enough to read from a distance, and spoken aloud. When a movement could go farther, a picture compares your position with the guide’s. Suggestions are always optional and depend on what is comfortable for you.",
        ],
      },
      {
        heading: "Review the session afterwards",
        picture: {
          files: pictures.repetitions,
          alt: "Five repetitions as bars beside a dashed line for the reference range. One is marked as the highest-scoring repetition and one as a repetition to review.",
        },
        paragraphs: [
          "The report shows what you completed, compares each repetition with a reference movement, and plays your recording beside the reference. It can suggest one thing to focus on next time.",
          "The movement match score describes how closely your movement matched the reference. It isn’t a measure of health, a clinical assessment, or physical therapy.",
        ],
      },
      {
        heading: "What happens to the video",
        paragraphs: [
          "Camera images and body positions are processed on your phone and then discarded. A single exercise is recorded on your phone for its report, and the recording is deleted when you close the report. Routines aren’t recorded.",
          "The body tracking software is Google MediaPipe. It sends Google technical data about its use, and never your images, video, or body positions. Motion Coach asks for your agreement before you use it for the first time.",
        ],
      },
      {
        heading: "Before you begin",
        paragraphs: [
          "Ask your doctor or physical therapist which exercises suit you, especially if you have fallen, experience freezing, or become dizzy. Use a stable chair or support, and stop if something hurts.",
        ],
      },
    ],
  },
  {
    slug: "medication-reminders",
    label: "Medications",
    summary:
      "Keep a schedule, get reminders, and record each dose as taken or skipped.",
    title: "Parkinson's Medication Reminders and Dose Tracking",
    description:
      "Set a Parkinson's medication schedule, receive reminders, and record each dose as taken or skipped with ParkiWell. Works without an internet connection.",
    heading: "Keep track of every dose.",
    intro:
      "Add your medications and the times you take them. ParkiWell shows which dose is next, reminds you, and keeps a history you can check.",
    picture: pictures.medications,
    detail: pictures.doses,
    alt: "The Health tab, with today's medications listed in order and the time of the next dose.",
    sections: [
      {
        heading: "Record a dose now or later",
        picture: {
          files: pictures.dose,
          alt: "A dose of Carbidopa-Levodopa scheduled for 11:00 AM, with a button to mark it as taken.",
        },
        paragraphs: [
          "When a dose is due, it appears at the top of Home. Mark it as taken, mark it as skipped, or enter the time you took it. You can correct a record or undo it.",
          "A past dose without a record is shown as not recorded. ParkiWell doesn’t assume that it was missed.",
        ],
      },
      {
        heading: "Reminders that follow your schedule",
        paragraphs: [
          "Reminders are created on your phone at the times you set, every day or on the days you choose. You can hide medication names on the lock screen.",
          "Reminders can be late or fail to appear, for example when a phone is off or notifications are turned off. Don’t rely on ParkiWell as your only reminder for a medication that has to be taken on time.",
        ],
      },
      {
        heading: "Look back at a week or a month",
        picture: {
          files: pictures.doses,
          alt: "The last seven days of a medication. Filled dots are doses taken, and an open dot is a dose without a record.",
          style: "cut",
        },
        paragraphs: [
          "Each medication shows its last seven days at a glance, and the dose history lists every scheduled dose with what you recorded.",
          "ParkiWell keeps a record. Don’t start, stop, or change a medication because of something in the app, and follow the instructions from your prescriber and pharmacist.",
        ],
      },
    ],
  },
  {
    slug: "symptom-tracking",
    label: "Symptoms",
    summary:
      "Log a symptom with its severity and a note, then see how your entries change over time.",
    title: "Parkinson's Symptom Tracker",
    description:
      "Log Parkinson's symptoms with severity and notes, follow one symptom over weeks or months, and share a summary with your care team. Records are stored on your device first.",
    heading: "Remember how each day felt.",
    intro:
      "Choose a symptom, rate it, and add a note if you want to. ParkiWell keeps the entries together, so you have something to refer to at your next appointment.",
    picture: pictures.symptoms,
    detail: pictures.severity,
    alt: "ParkiWell's symptom screens on a phone, with severity levels from very mild to very severe.",
    sections: [
      {
        heading: "Log a symptom",
        picture: {
          files: pictures.severity,
          alt: "Five severity levels drawn as rising bars, from very mild to very severe. Mild is selected.",
          style: "cut",
        },
        paragraphs: [
          "Tremor, stiffness, slowness, balance, freezing, sleep, mood, and other common symptoms are ready to choose, and you can add your own. Severity has five levels, from very mild to very severe.",
        ],
      },
      {
        heading: "See one symptom over time",
        paragraphs: [
          "The chart follows one symptom over 14 days, three months, or a year, and always says how many entries it is based on. A day without an entry is shown as a day without data.",
          "ParkiWell describes what you recorded. It doesn’t explain what caused a symptom or whether a treatment works.",
        ],
      },
      {
        heading: "Share a summary",
        picture: {
          files: pictures.summary,
          alt: "A record summary for October 5 to December 30, with the number of entries for each symptom and how severe they were. It states that it is not a clinical assessment.",
          style: "fade",
        },
        paragraphs: [
          "Select the records you want to include, and ParkiWell writes a plain summary on your phone. You choose who receives it. The file isn’t encrypted, so share it with care.",
        ],
      },
    ],
  },
  {
    slug: "speech-movement-practice",
    label: "Practice",
    summary:
      "Find movement and speech sessions from Parkinson’s organizations and keep a history.",
    title: "Speech and Movement Practice for Parkinson's",
    description:
      "Browse speech and movement videos from Parkinson's organizations, set weekly goals if you want them, and keep a history of your practice with ParkiWell.",
    heading: "Practice speech and movement at your own pace.",
    intro:
      "ParkiWell gathers guided videos from Parkinson’s organizations, suggests a session, and keeps track of the ones you complete.",
    picture: pictures.practice,
    detail: pictures.calendar,
    alt: "The Practice tab, with a suggested chair workout and links to Motion Coach, movement sessions, and speech sessions.",
    sections: [
      {
        heading: "Find a session that fits",
        paragraphs: [
          "Movement sessions can be filtered by length and by whether you can do them in a chair. Speech sessions cover voice and clear speech. Each video names the organization that made it.",
          "The videos play from YouTube, so they need an internet connection, and YouTube may show ads or collect information when a video loads.",
        ],
      },
      {
        heading: "Weekly goals are optional",
        picture: {
          files: pictures.week,
          alt: "This week's practice: none of four movement sessions and one of three speech sessions completed.",
        },
        paragraphs: [
          "Decide how many movement and speech sessions you’d like to complete each week. You can change the numbers at any time or have no goal at all.",
        ],
      },
      {
        heading: "Your practice history",
        picture: {
          files: pictures.calendar,
          alt: "A calendar of the last four weeks with five practice days filled in.",
        },
        paragraphs: [
          "A calendar marks the days you practiced, and the list below it shows each session. Motion Coach sessions appear there too, with a link to their results.",
        ],
      },
    ],
  },
];
