import Link from "next/link";
import type { ReactNode } from "react";
import { OpenAnswer } from "@/components/open-answer";
import { Questions, type Question } from "@/components/questions";
import { SectionLink } from "@/components/section-link";
import { features } from "@/content/features";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Support",
  description:
    "Get help with ParkiWell, including medication reminders, backups, moving to a new phone, Motion Coach, and deleting your account or records.",
  path: "/support",
});

const email = (
  <a href={`mailto:${site.email}`} className="inline-link">
    email us
  </a>
);

/** What each way of leaving removes. */
const removals = [
  ["Sign out", "Removed", "Kept", "Kept"],
  ["Stop storing health data online", "Kept", "Deleted, with your account", "Deleted"],
  ["Delete account", "Deleted", "Deleted", "Deleted"],
  ["Erase all data, without an account", "Deleted", "Not affected", "Not affected"],
] as const;

const places = ["On this device", "Online records", "Community posts"] as const;

/** The three ways to leave, next to each other, because they differ a lot. */
const Removals = () => (
  <table className="compare">
    <caption className="sr-only">What each choice removes, and where</caption>
    <thead>
      <tr>
        <td />
        {places.map((place) => (
          <th key={place} scope="col">
            {place}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {removals.map(([action, ...results]) => (
        <tr key={action}>
          <th scope="row">{action}</th>
          {results.map((result, index) => (
            <td key={places[index]} data-label={places[index]}>
              {result}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

const topics: {
  id: string;
  title: string;
  more?: { href: string; text: string };
  /** What to show above the questions. */
  before?: ReactNode;
  items: readonly Question[];
}[] = [
  {
    id: "reminders",
    title: "Medication reminders",
    more: { href: features.medications.path, text: features.medications.link },
    items: [
      {
        id: "no-reminders",
        question: "Why am I not receiving medication reminders?",
        answer: (
          <>
            <p>
              Reminders are off until you turn them on. Check these settings:
            </p>
            <ol>
              <li>
                In ParkiWell, open Profile, then Medication reminders, and make
                sure they’re on. The page shows your next reminder.
              </li>
              <li>
                In your phone’s settings, allow notifications for ParkiWell.
              </li>
              <li>
                On Android, allow exact alarms if ParkiWell says that reminders
                may be late.
              </li>
              <li>
                Check the days and times of the medication. A phone can hold up to
                60 ParkiWell reminders, and the page lists any that couldn’t be
                set.
              </li>
              <li>
                On iPhone, close ParkiWell or lock the screen. Reminders don’t
                appear while the app is open, because Home shows the dose.
              </li>
            </ol>
            <p>
              If they still don’t arrive, {email} with your phone model and its
              system version.
            </p>
          </>
        ),
      },
      {
        id: "hide-names",
        question: "Can I hide medication names on the lock screen?",
        answer:
          "Yes. Open Profile, then Medication reminders, and turn on “Hide medication names”. On iPhone, names are hidden unless you choose to show them.",
      },
    ],
  },
  {
    id: "motion-coach",
    title: "Motion Coach",
    more: { href: features.coach.path, text: features.coach.link },
    items: [
      {
        id: "not-detected",
        question: "What if Motion Coach can’t detect my movement?",
        answer: (
          <>
            <p>
              Stand your phone upright on a stable surface in a well-lit room, and
              stay in the middle of the view. If your body doesn’t fit the
              outline, move the phone farther away. Don’t step backward to get
              into view, because you could fall.
            </p>
            <p>
              For standing and leg exercises, your feet need to be visible too. It
              also helps if nobody else is in view.
            </p>
          </>
        ),
      },
      {
        id: "without-camera",
        question: "Can I exercise without the camera?",
        answer:
          "Yes. Open an exercise and choose “Do it without the camera”. You follow the demonstration at your own pace, and Motion Coach doesn’t count repetitions or compare your movement. Mark the exercise as complete to add it to your practice history.",
      },
      {
        id: "keep-recording",
        question: "How do I keep the recording of an exercise?",
        answer:
          "Select “Save or share video” in the exercise report before you close it. ParkiWell deletes the recording when the report closes. Routines aren’t recorded.",
      },
      {
        id: "ai-summaries",
        question: "How do I turn AI summaries on or off?",
        answer: (
          <>
            <p>
              Open Profile, then Motion Coach, and use the setting “AI session
              summaries”. It’s off by default. You need an account, and “Back up
              Motion Coach results” has to be on. Summaries are available for
              routines that have a match score.
            </p>
            <p>ParkiWell then sends this to Anthropic, an AI company:</p>
            <ul>
              <li>Your scores, and your previous score for the same routine</li>
              <li>The number of exercises and repetitions</li>
              <li>The fact that ParkiWell is an app for people with Parkinson’s</li>
            </ul>
            <p>
              Your name, images, and video aren’t sent. AI can make mistakes, and
              a summary isn’t medical advice.
            </p>
          </>
        ),
      },
    ],
  },
  {
    id: "records",
    title: "Records and backup",
    items: [
      {
        id: "recover",
        question: "Can I recover my records after losing my phone?",
        answer: (
          <>
            <p>
              If you have an account, sign in on your new phone. The records that
              were backed up will return.
            </p>
            <p>
              Without an account, you need a backup file that you exported before
              you lost the phone. Open Profile, then Backup and data, and choose “Restore from a backup file”.
            </p>
            <p>
              A backup of the whole phone doesn’t restore your records. On
              iPhone, the key that unlocks them stays on the old phone. On
              Android, ParkiWell’s files aren’t part of the backup.
            </p>
          </>
        ),
      },
      {
        id: "move",
        question: "How do I move my records to another phone?",
        answer: (
          <>
            <p>
              With an account, sign in on the new phone after your records are
              backed up. Without one, open Profile, then Backup and data, and
              choose “Export a backup file”. Then restore the file on the new phone.
            </p>
            <p>
              Restoring adds the missing records and doesn’t change the ones
              already on the phone. A backup file also brings your weekly goals, unless you’ve already set goals on the new phone. An account doesn’t store them. With either method, you’ll need to add your photo and choose the order of Home again.
            </p>
            <p>
              A backup file isn’t encrypted, so keep it somewhere safe. Turn on
              medication reminders again on the new phone.
            </p>
          </>
        ),
      },
      {
        id: "sign-out",
        question: "What happens when I sign out?",
        answer: (
          <>
            <p>
              ParkiWell removes your records from the device. Records that were
              backed up return when you sign in again, and changes that weren’t
              backed up are lost.
            </p>
            <p>
              Your weekly goals, the order of Home, and your photo are stored only on the device, so you’ll need to set them up again. Medication
              reminders turn off. ParkiWell lists what you would lose before you
              confirm.
            </p>
          </>
        ),
      },
    ],
  },
  {
    id: "account",
    title: "Accounts and deletion",
    before: <Removals />,
    more: { href: "/privacy", text: "Read the Privacy Policy" },
    items: [
      {
        id: "delete-account",
        question: "How do I delete my account?",
        answer: (
          <>
            <p>
              Open Profile, then Account, and choose “Delete account”. This
              permanently deletes your account, your online records, and your
              posts, and it erases the records on that device.
            </p>
            <p>
              Export a backup file first if you want to keep them. If you no
              longer have the app, {email}.
            </p>
          </>
        ),
      },
      {
        id: "erase",
        question: "How do I delete my records if I don’t have an account?",
        answer:
          "Open Profile, then Account, and choose “Erase all data”. This permanently deletes the records on your device. Removing the app deletes them too, so export a backup file first if you want to keep them. If you used an account before, sign in and delete it to remove its records and posts.",
      },
      {
        id: "stop-storing",
        question:
          "Can I stop storing records online and keep using ParkiWell?",
        answer:
          "Yes. Open Profile, then Backup and data, and choose “Stop storing health data online”. ParkiWell copies your records to your device, then deletes your account, its online records, and your posts. You can keep using the app without an account.",
      },
      {
        id: "request-data",
        question: "How do I request a copy of my information?",
        answer: (
          <p>
            Your records can be exported in the app. For anything else, such as
            a request to correct or delete information, {email}. You don’t need
            an account to ask. The{" "}
            <Link href="/privacy" className="inline-link">
              Privacy Policy
            </Link>{" "}
            explains your choices.
          </p>
        ),
      },
    ],
  },
  {
    id: "launch",
    title: "Before the launch",
    items: [
      {
        id: "download",
        question: "When can I download ParkiWell?",
        answer: (
          <p>
            ParkiWell isn’t available yet. It’s coming to iPhone and Android in
            the United States.{" "}
            <SectionLink href="/#get" className="inline-link">
              Get notified at launch
            </SectionLink>
            .
          </p>
        ),
      },
      {
        question: "How much does ParkiWell cost?",
        answer:
          "ParkiWell is free and has no ads of its own. Practice videos play from YouTube, which may show ads.",
      },
      {
        id: "leave-list",
        question: "How do I leave the launch list?",
        answer: (
          <p>
            Please {email} from the address you signed up with, and we’ll remove it from the list.
          </p>
        ),
      },
    ],
  },
];

export default function SupportPage() {
  return (
    <>
      <OpenAnswer />
      <header className="opening opening--words">
        <div className="wrap split">
          <div className="intro">
            <h1 className="page-title">How can we help?</h1>
            <p className="lead">
              Find an answer below, or email us with a question or feedback.
            </p>
          </div>
          <div className="contact">
            <a href={`mailto:${site.email}`} className="mail">
              {site.email}
            </a>
            <p>
              Tell us what you were trying to do. If something isn’t working,
              include your phone model and its system version.
            </p>
          </div>
        </div>
      </header>
      <div className="wrap topics">
        {topics.map(({ id, title, items, more, before }) => (
          <section
            key={id}
            id={id}
            className="split"
            aria-labelledby={`${id}-title`}
          >
            <div>
              <h2 id={`${id}-title`} className="subtitle">
                {title}
              </h2>
              {more && (
                <Link href={more.href} prefetch={false} className="link">
                  <span>{more.text}</span>
                </Link>
              )}
            </div>
            <div>
              {before}
              <Questions items={items} />
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
