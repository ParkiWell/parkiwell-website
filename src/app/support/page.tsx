import Link from "next/link";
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
  ["Erase all data, without an account", "Deleted", "None to delete", "None to delete"],
] as const;

const places = ["On this device", "Online records", "Community posts"] as const;

const topics: {
  id: string;
  title: string;
  more?: { href: string; text: string };
  items: readonly Question[];
}[] = [
  {
    id: "records",
    title: "Records and backup",
    items: [
      {
        question: "Can I recover my records after losing my phone?",
        answer: (
          <>
            <p>
              If you have an account, sign in on your new phone. The records that
              were backed up will return.
            </p>
            <p>
              Without an account, you need a backup file that you exported before
              you lost the phone. Open Profile, then Backup and data, and choose
              Restore from a backup file.
            </p>
            <p>
              A backup of the whole phone can’t bring your records back. On iPhone, the key that unlocks them stays on the old phone. On Android, the backup leaves them out.
            </p>
          </>
        ),
      },
      {
        question: "How do I move my records to another phone?",
        answer: (
          <>
            <p>
              With an account, sign in on the new phone after your records are
              backed up. Without one, open Profile, then Backup and data, and
              choose Export a backup file. Then restore the file on the new phone.
            </p>
            <p>
              A backup file isn’t encrypted, so keep it somewhere safe. Turn on
              medication reminders again on the new phone.
            </p>
          </>
        ),
      },
      {
        question: "What happens when I sign out?",
        answer: (
          <>
            <p>
              ParkiWell removes your records from the device. Records that were
              backed up return when you sign in again, and changes that weren’t
              backed up are lost.
            </p>
            <p>
              Your weekly goals, health priorities, and photo are stored only on
              the device, so you’ll need to set them up again. Medication
              reminders turn off. ParkiWell lists what you would lose before you
              confirm.
            </p>
          </>
        ),
      },
    ],
  },
  {
    id: "reminders",
    title: "Medication reminders",
    more: { href: features.medications.path, text: features.medications.link },
    items: [
      {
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
        question: "Can I hide medication names on the lock screen?",
        answer:
          "Yes. Open Profile, then Medication reminders, and turn on Hide medication names. On iPhone, names are hidden unless you choose to show them.",
      },
    ],
  },
  {
    id: "motion-coach",
    title: "Motion Coach",
    more: { href: features.coach.path, text: features.coach.link },
    items: [
      {
        question: "What if Motion Coach can’t detect my movement?",
        answer: (
          <>
            <p>
              Stand your phone upright on a stable surface in a well-lit room, and
              stay in the middle of the picture. If your body doesn’t fit the
              outline, move the phone farther away. Don’t step backward to fit, because you could fall.
            </p>
            <p>
              For standing and leg exercises, your feet need to be visible too. It
              also helps if nobody else is in view.
            </p>
          </>
        ),
      },
      {
        question: "Can I exercise without the camera?",
        answer:
          "Yes. Open an exercise and choose Do it without the camera. You follow the demonstration at your own pace, and Motion Coach doesn’t count repetitions or compare your movement. Mark the exercise as complete to add it to your practice history.",
      },
      {
        question: "How do I turn AI summaries on or off?",
        answer:
          "Open Profile, then Motion Coach, and use the AI session summaries setting. It’s off by default. You need an account with Back up Motion Coach results turned on.",
      },
    ],
  },
  {
    id: "account",
    title: "Accounts and privacy",
    more: { href: "/privacy", text: "Read the Privacy Policy" },
    items: [
      {
        question:
          "What’s the difference between signing out and deleting my account?",
        answer: (
          <table className="compare compare--small">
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
        ),
      },
      {
        question: "How do I delete my account?",
        answer: (
          <>
            <p>
              Open Profile, then Account, and choose Delete account. This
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
        question:
          "Can I stop storing records online and keep using ParkiWell?",
        answer:
          "Yes. Open Profile, then Backup and data, and choose Stop storing health data online. ParkiWell copies your records to your device, then deletes your account, its online records, and your posts. You can keep using the app without an account.",
      },
      {
        question: "How do I leave the launch list?",
        answer: (
          <p>
            From the address you signed up with, {email}, and we’ll remove it.
          </p>
        ),
      },
    ],
  },
];

export default function SupportPage() {
  return (
    <>
      <header className="opening opening--words">
        <div className="wrap">
          <div className="intro">
            <h1 className="page-title">How can we help?</h1>
            <p className="lead">
              For help with ParkiWell, questions about your account, or feedback,
              contact us by email.
            </p>
            <p>
              <a href={`mailto:${site.email}`} className="mail">
                {site.email}
              </a>
            </p>
            <p className="intro__note">
              ParkiWell isn’t available to download yet.{" "}
              <SectionLink href="/#get" className="inline-link">
                Get notified at launch
              </SectionLink>
              .
            </p>
          </div>
          <nav aria-label="Topics">
            <ul className="jumps">
              {topics.map(({ id, title }) => (
                <li key={id}>
                  <SectionLink href={`#${id}`}>{title}</SectionLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <div className="wrap topics">
        {topics.map(({ id, title, items, more }) => (
          <section key={id} id={id} aria-labelledby={`${id}-title`}>
            <div>
              <h2 id={`${id}-title`} className="heading">
                {title}
              </h2>
              {more && (
                <Link href={more.href} prefetch={false} className="link">
                  <span>{more.text}</span>
                </Link>
              )}
            </div>
            <Questions items={items} />
          </section>
        ))}
      </div>
      <section className="band">
        <div className="wrap split">
          <h2 className="title">Still need help?</h2>
          <div className="prose">
            <p>
              Write to{" "}
              <a href={`mailto:${site.email}`} className="inline-link">
                {site.email}
              </a>
              . Tell us what you were trying to do, and include your phone model
              and its system version if the app isn’t working as expected.
            </p>
            <p>
              To request a copy of your information or ask us to delete it, use
              the same address. The{" "}
              <Link href="/privacy" className="inline-link">
                Privacy Policy
              </Link>{" "}
              explains your choices.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
