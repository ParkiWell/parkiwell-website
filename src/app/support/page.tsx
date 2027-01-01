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
    "Help with ParkiWell: medication reminders, Motion Coach, health summaries, moving records to a new phone, and deleting an account.",
  path: "/support",
});

const email = (
  <a href={`mailto:${site.email}`} className="inline-link">
    email us
  </a>
);

/** What each way of leaving does, and to what. */
const removals = [
  {
    action: "Sign out",
    results: ["Removed", "Lost", "Kept", "Kept", "Kept", "Stay signed in"],
  },
  {
    action: "Delete account",
    results: [
      "Deleted",
      "Deleted",
      "Deleted",
      "Deleted",
      "Deleted",
      "Keep the records stored on them",
    ],
  },
  {
    action: "Delete account and keep records",
    results: [
      "Kept",
      "Kept",
      "Deleted",
      "Deleted",
      "Deleted",
      "Keep the records stored on them",
    ],
  },
  {
    action: "Erase all data (without an account)",
    results: [
      "Deleted",
      "Deleted",
      "None stored",
      "None",
      "None",
      "Not affected",
    ],
  },
] as const;

const places = [
  "Records on this device",
  "Changes not backed up",
  "Online records",
  "Account",
  "Posts and comments",
  "Other devices",
] as const;

/** The four choices next to each other, because they differ a lot. */
const Removals = () => (
  <div className="removals">
    <table className="compare">
      <caption className="sr-only">
        What happens to your information with each choice
      </caption>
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
        {removals.map(({ action, results }) => (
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
    <p>
      None of these choices affect files that you’ve exported, printed, or
      shared.
    </p>
  </div>
);

const topics: {
  id: string;
  title: string;
  more?: { href: string; text: string };
  /** What to show above the questions, across the whole page. */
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
            <p>Check these settings in order:</p>
            <ol>
              <li>
                In ParkiWell, open Profile, then Medication reminders. Turn on
                “Remind me about my medications” if it’s off. The page also
                shows when your next reminder is due.
              </li>
              <li>
                In your phone’s settings, make sure that notifications are
                allowed for ParkiWell.
              </li>
              <li>
                On Android, select “Allow exact alarms” if the page says that
                reminders may be a few minutes late.
              </li>
              <li>
                Check the days and times of the medication. As-needed
                medications don’t have reminders. ParkiWell can schedule up to
                60 reminders at a time. Any that couldn’t be scheduled are
                listed on the Medication reminders page.
              </li>
              <li>
                On iPhone, close ParkiWell or lock the screen. Reminders don’t
                appear while the app is open.
              </li>
            </ol>
            <p>
              If they still don’t arrive, {email} and include your phone model
              and software version.
            </p>
          </>
        ),
      },
      {
        id: "already-recorded",
        question: "Why was I reminded about a dose I had already recorded?",
        answer:
          "Reminders are planned ahead of time on your phone. They arrive at each scheduled time, even if you recorded the dose earlier.",
      },
      {
        id: "hide-names",
        question: "How do I hide medication names on the lock screen?",
        answer:
          "Open Profile, then Medication reminders, and turn on “Hide medication names”. It’s already on when you first use ParkiWell on an iPhone, and off on Android.",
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
        question: "What can I do if Motion Coach can’t detect my movement?",
        answer: (
          <>
            <ol>
              <li>
                Stand your phone upright on a stable surface, about 8 feet (2.5
                meters) away, in a well-lit room.
              </li>
              <li>
                Make sure that you’re inside the outline on the screen. If your
                body doesn’t fit, move the phone farther away. Don’t step
                backward to get into view, because you could fall.
              </li>
              <li>
                For leg and standing exercises, check that the camera can see
                your feet.
              </li>
              <li>Make sure that nobody else is in view.</li>
            </ol>
          </>
        ),
      },
      {
        id: "without-camera",
        question: "How do I exercise without the camera?",
        answer:
          "Open an exercise and choose “Practice without the camera”. A demonstration and written instructions guide you through it, and you can have the instructions read aloud. Motion Coach doesn’t count repetitions or give feedback. When you’re done, select “Mark as complete” to add the exercise to your practice history.",
      },
      {
        id: "keep-recording",
        question: "How do I save the recording of an exercise?",
        answer:
          "Select “Save or share video” in the exercise report before you close it. ParkiWell deletes the recording when the report closes, and it can’t be recovered. Routines aren’t recorded.",
      },
      {
        id: "ai-summaries",
        question: "How do I turn AI summaries on or off?",
        answer: (
          <>
            <p>
              Open Profile, then Motion Coach, and use the “AI session
              summaries” setting. It’s off until you turn it on. AI summaries
              need an account with “Back up Motion Coach results” turned on, and
              they’re available for routines that have a match score.
            </p>
            <p>
              When you finish one of those routines, ParkiWell sends the
              following to Anthropic, the company that provides the AI:
            </p>
            <ul>
              <li>Your scores, and your previous score for the same routine</li>
              <li>The number of exercises and repetitions</li>
              <li>
                The fact that ParkiWell is an app for people with Parkinson’s
              </li>
            </ul>
            <p>
              Your name, images, and video aren’t sent. AI can make mistakes,
              and a summary isn’t medical advice.
            </p>
          </>
        ),
      },
    ],
  },
  {
    id: "records",
    title: "Records and backup",
    more: { href: features.symptoms.path, text: features.symptoms.link },
    items: [
      {
        id: "health-summary",
        question: "How do I create a health summary?",
        answer: (
          <>
            <ol>
              <li>Open Health or Profile, and select Health summary.</li>
              <li>Choose a time period and the records to include.</li>
              <li>Select “Preview summary” and check what it contains.</li>
              <li>
                Select “Save PDF” or “Share”. You can also print the summary, or
                export the records for a spreadsheet as a CSV file.
              </li>
            </ol>
            <p>
              The files aren’t encrypted, so share them only with people you
              trust.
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
              If you have an account, sign in on the new phone after your
              records have been backed up. Without an account, use a backup
              file:
            </p>
            <ol>
              <li>
                On the old phone, open Profile, then Backup and data, and select
                “Export a backup file”.
              </li>
              <li>
                Send the file to the new phone. It isn’t encrypted, so keep it
                somewhere safe.
              </li>
              <li>
                On the new phone, open the same page and select “Restore from a
                backup file”.
              </li>
            </ol>
            <p>
              Restoring adds missing records and doesn’t change the ones that
              are already on the phone. Afterward, turn on medication reminders
              again and choose your Home screen order and profile photo. A
              backup file includes your weekly goals, but an account doesn’t, so
              you may need to set those again as well.
            </p>
          </>
        ),
      },
      {
        id: "recover",
        question: "Can I recover my records after losing my phone?",
        answer: (
          <>
            <p>
              With an account, sign in on your new phone, and the records that
              were backed up will return. Without one, you need a backup file
              that you exported before losing the phone. Open Profile, then
              Backup and data, and select “Restore from a backup file”.
            </p>
            <p>
              An iCloud or Google backup of the whole phone doesn’t include
              readable ParkiWell records. On iPhone, the key that decrypts them
              stays on the old phone. On Android, ParkiWell’s files aren’t part
              of the backup.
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
              ParkiWell removes your records from the device. The ones that were
              backed up return when you sign in again, but changes that weren’t
              backed up are lost. ParkiWell lists them before you confirm.
            </p>
            <p>
              Medication reminders turn off. Your weekly goals, Home screen
              order, and photo are only stored on the device, so you’ll need to
              set them up again.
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
              Deleting your account can’t be undone. It deletes your online
              records, posts, and comments, and erases the records on the device
              you’re using. If you’d like to keep a copy, export a backup file
              first.
            </p>
            <ol>
              <li>Open Profile, then Account.</li>
              <li>Select “Delete account”.</li>
              <li>Type DELETE to confirm.</li>
            </ol>
            <p>
              You don’t need the app to delete your account. If you no longer
              have it, {email} from the address that you signed in with, and
              we’ll delete the account for you.
            </p>
          </>
        ),
      },
      {
        id: "stop-storing",
        question: "Can I delete my account and keep my records?",
        answer: (
          <>
            <p>
              Yes. This permanently deletes your account, online records, posts,
              and comments, and you can keep using ParkiWell without an account.
            </p>
            <p>
              ParkiWell first copies any records that are missing on your
              device. If the copy fails, nothing is deleted. AI summaries aren’t
              copied. Your device keeps your latest 1,000 Motion Coach results,
              and ParkiWell asks you before it deletes older ones.
            </p>
            <ol>
              <li>Open Profile, then Backup and data.</li>
              <li>Under Consent, select “Delete account and keep records”.</li>
            </ol>
          </>
        ),
      },
      {
        id: "erase",
        question: "How do I delete my records if I don’t have an account?",
        answer: (
          <>
            <p>
              Erasing your records can’t be undone, so export a backup file
              first if you’d like to keep them.
            </p>
            <ol>
              <li>Open Profile and scroll to the end of the page.</li>
              <li>Select “Erase all data”.</li>
              <li>Type DELETE to confirm.</li>
            </ol>
            <p>
              Removing the app also deletes the records on your device. If you
              had an account before, sign in and delete it to remove its online
              records and posts.
            </p>
          </>
        ),
      },
      {
        id: "request-data",
        question: "How do I make a privacy request?",
        answer: (
          <p>
            You can export most of your records in the app. To ask for a copy of
            other information, or to have something corrected or deleted,{" "}
            {email} and say that it’s a privacy request. You don’t need an
            account. The{" "}
            <Link href="/privacy" className="inline-link">
              Privacy Policy
            </Link>{" "}
            explains your rights and how we respond.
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
            the United States. You can{" "}
            <SectionLink href="/#get" className="inline-link">
              get notified at launch
            </SectionLink>
            .
          </p>
        ),
      },
      {
        id: "leave-list",
        question: "How do I leave the launch list?",
        answer: (
          <p>
            To be removed from the list, {email} from the address that you
            signed up with.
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
            <h1 className="page-title">Help with ParkiWell</h1>
            <p className="lead">
              Find instructions and answers to common questions below, or write
              to us.
            </p>
          </div>
          <div className="contact">
            <a href={`mailto:${site.email}`} className="mail">
              {site.email}
            </a>
            <p>
              If something isn’t working, tell us what you were trying to do and
              what happened. Your phone model and software version can help us
              investigate. Leave out medical details and screenshots of your
              records.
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
            {before}
            <div className="topics__questions">
              <Questions items={items} />
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
