import Link from "next/link";
import { Questions } from "@/components/questions";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata = pageMetadata(
  "App Support & Account Help",
  "Get help with ParkiWell: contact the team, make a privacy or deletion request, and read answers to common questions.",
  "/support",
);

const topics = [
  {
    title: "Records and backup",
    items: [
      {
        question: "I lost my phone. Are my records gone?",
        answer:
          "If you had an account, sign in on the new phone and your backed-up records return. Without an account, records exist only on the device, unless you exported a backup file and saved it somewhere else.",
      },
      {
        question: "How do I move my records to another phone?",
        answer:
          "Create an account and sign in on the new phone, or open Profile, then Backup and data, and export a backup file that you restore on the new phone. The file isn’t encrypted, so keep it somewhere safe.",
      },
      {
        question: "What happens when I sign out?",
        answer:
          "Signing out removes your records from the device. The records in your account return when you sign in. Weekly goals, health priorities, custom symptoms, and your photo don’t return, and neither do Motion Coach results unless you turned on their backup. The app lists what would be lost before you sign out.",
      },
    ],
  },
  {
    title: "Medication reminders",
    items: [
      {
        question: "My reminders aren’t arriving",
        answer:
          "Check that notifications are allowed for ParkiWell in your phone’s settings, that reminders are on in the app, and that the medication has a scheduled time. If they still don’t arrive, email us with your phone model and its system version.",
      },
      {
        question: "Can I hide medication names on the lock screen?",
        answer:
          "Yes. Open Profile, then Medication reminders, and choose to hide medication names.",
      },
    ],
  },
  {
    title: "Motion Coach",
    items: [
      {
        question: "Motion Coach can’t see me",
        answer:
          "Place the phone upright on a stable surface, move back until your body fits the outline, and make sure the room is well lit. Stay in the middle of the picture. For standing and leg exercises, your feet need to be visible too.",
      },
      {
        question: "Can I exercise without the camera?",
        answer:
          "Yes. Follow the demonstration at the top of an exercise at your own pace. Without the camera, Motion Coach doesn’t count repetitions or compare your movement with the guide.",
      },
    ],
  },
  {
    title: "Your account",
    items: [
      {
        question: "How do I delete my account?",
        answer:
          "Open Profile, then Account, and choose Delete account. This deletes the account, its records, and your posts, and it erases the records on that device. Export a backup file first if you want to keep them.",
      },
      {
        question: "Can I stop storing records online and keep using the app?",
        answer:
          "Yes. Open Profile, then Backup and data, and choose Stop storing health data online. This deletes the account with its online records. The records on your device stay.",
      },
    ],
  },
];

export default function SupportPage() {
  return (
    <>
      <section className="page-top">
        <div className="wrap support-top">
          <h1 className="title-large">How can we help?</h1>
          <div>
            <p className="lead">
              Write to us about a problem, an idea, or your account. A person
              reads every message and usually answers within a couple of days.
            </p>
            <p className="mt-6">
              <a href={`mailto:${site.email}`} className="support-mail">
                {site.email}
              </a>
            </p>
            <p className="body mt-6">
              For a copy of your information or a deletion request, write to the
              same address. The{" "}
              <Link href="/privacy" className="inline-link">
                Privacy Policy
              </Link>{" "}
              explains your choices.
            </p>
          </div>
        </div>
      </section>
      <div className="wrap support-topics">
        {topics.map((topic) => (
          <section key={topic.title}>
            <h2 className="heading">{topic.title}</h2>
            <Questions items={topic.items} />
          </section>
        ))}
      </div>
    </>
  );
}
