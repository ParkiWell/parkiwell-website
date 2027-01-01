import Link from "next/link";
import type { ReactNode } from "react";
import { Art } from "@/components/art";
import { Crop } from "@/components/crop";
import { Facts } from "@/components/facts";
import { Account, Camera, Signal } from "@/components/icons";
import { Phone, phoneWidth } from "@/components/phone";
import { SectionLink } from "@/components/section-link";
import { Signup } from "@/components/signup";
import { features, type FeatureName } from "@/content/features";
import { pageMetadata } from "@/lib/metadata";
import { pictures } from "@/lib/pictures";

export const metadata = pageMetadata({
  title: "Features",
  description:
    "An overview of ParkiWell: medication reminders, symptom tracking, health summaries, Motion Coach, guided videos, resources, and backup.",
  path: "/features",
});

/** The four parts of the app, in the order on the page. */
const groups = [
  {
    id: "daily",
    title: "Medications, symptoms, and health summaries",
    text: "Reminders, dose history, symptom trends, and reports",
  },
  {
    id: "practice",
    title: "Movement and speech practice",
    text: "Motion Coach, guided videos, and weekly goals",
  },
  {
    id: "community",
    title: "Resources and community",
    text: "Helplines, guides, and posts from other members",
  },
  {
    id: "settings",
    title: "Personalization and data",
    text: "Home screen, appearance, backup, and privacy",
  },
] as const;

/** What still works when something is missing or turned off. */
const needs = [
  {
    icon: Account,
    name: "Without an account",
    text: "Everything works except online backup, AI summaries, and the community.",
  },
  {
    icon: Signal,
    name: "Without an internet connection",
    text: "You can keep records and exercise with Motion Coach. Videos, online backup, AI summaries, and the community need a connection.",
  },
  {
    icon: Camera,
    name: "Without the camera",
    text: "You can follow videos and do any single exercise from its instructions. Motion Coach can’t count repetitions or give feedback.",
  },
] as const;

/** One of the four parts of the app, with its name on the left. */
function Group({
  id,
  picture,
  children,
}: {
  id: (typeof groups)[number]["id"];
  picture: ReactNode;
  children: ReactNode;
}) {
  const title = groups.find((group) => group.id === id)?.title;
  return (
    <section id={id} className="group wrap" aria-labelledby={`${id}-title`}>
      <div className="split">
        <div>
          <h2 id={`${id}-title`} className="title">
            {title}
          </h2>
          {picture}
        </div>
        <ul className="group__items">{children}</ul>
      </div>
    </section>
  );
}

/** One thing that the app does. The first of a group stands out. */
function Item({
  title,
  isLead = false,
  children,
}: {
  title: string;
  isLead?: boolean;
  children: ReactNode;
}) {
  return (
    <li className={isLead ? "item item--lead" : "item"}>
      <h3 className={isLead ? "subtitle" : "heading"}>{title}</h3>
      <div>{children}</div>
    </li>
  );
}

const FeatureLink = ({ feature }: { feature: FeatureName }) => (
  <Link href={features[feature].path} prefetch={false} className="link">
    <span>{features[feature].link}</span>
  </Link>
);

export default function FeaturesPage() {
  return (
    <>
      <header className="opening">
        <div className="wrap split">
          <div className="intro">
            <h1 className="page-title">Explore ParkiWell</h1>
            <p className="lead">
              See what each part of the app does, and which features need an
              account, a camera, or an internet connection.
            </p>
          </div>
          <nav aria-label="Parts of the app">
            <ul className="index">
              {groups.map(({ id, title, text }) => (
                <li key={id}>
                  <SectionLink href={`#${id}`}>
                    <strong>{title}</strong>
                    <span>{text}</span>
                  </SectionLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <Group
        id="daily"
        picture={
          <Crop
            picture={pictures["day-doses"]}
            alt="Today’s medications in the Health tab. One dose is skipped, one is not recorded yet, and the next two are scheduled for later."
          />
        }
      >
        <Item title="Medications and reminders" isLead>
          <p>
            Set up a schedule for each medication, and turn on reminders if
            you’d like a notification at every scheduled time. Your dose history
            shows what you recorded as taken or skipped, and which doses have no
            entry.
          </p>
          <FeatureLink feature="medications" />
        </Item>
        <Item title="Symptom tracking">
          <p>
            Log multiple symptoms at once, rate the severity of each one, and
            add notes. A chart shows how each symptom has changed over periods
            ranging from two weeks to a year.
          </p>
          <FeatureLink feature="symptoms" />
        </Item>
        <Item title="Health summaries">
          <p>
            Create a PDF of your records for an appointment. Choose which
            records to include, and preview the summary before you share it.
          </p>
          <SectionLink
            href={`${features.symptoms.path}#summary`}
            className="link"
          >
            <span>How health summaries work</span>
          </SectionLink>
        </Item>
      </Group>

      <Group
        id="practice"
        picture={
          <Phone>
            <Art
              picture={pictures["exercise-peak"]}
              alt="Motion Coach during an arm raise, with the ring around the camera view full."
              sizes={phoneWidth}
            />
          </Phone>
        }
      >
        <Item title="Motion Coach" isLead>
          <p>
            Motion Coach uses your phone’s camera to count repetitions and
            provide feedback as you exercise. A single exercise ends with a
            detailed report. Routines combine several exercises, with a rest
            between them.
          </p>
          <FeatureLink feature="coach" />
        </Item>
        <Item title="Movement and speech videos">
          <p>
            Follow videos from the Parkinson’s Foundation, LSVT Global, and
            other organizations. You can filter movement videos by length and
            show only those you can do seated.
          </p>
          <FeatureLink feature="practice" />
        </Item>
        <Item title="Practice history and goals">
          <p>
            Completed sessions appear on a calendar, together with walks,
            classes, and other activities you add yourself. You can also set
            weekly goals for movement and speech.
          </p>
        </Item>
      </Group>

      <Group
        id="community"
        picture={
          <Crop
            picture={pictures.resources}
            alt="Resources in the app. The Parkinson’s Foundation Helpline and the 988 crisis line are listed under phone support, followed by a link to find a specialist."
          />
        }
      >
        <Item title="Helplines and guides" isLead>
          <p>
            Find the 988 crisis line, the Parkinson’s Foundation Helpline, a
            directory of specialists, daily living guides, and an events
            calendar. You don’t need an account. Links open each organization’s
            own website, and the phone numbers are for the United States.
          </p>
        </Item>
        <Item title="Community">
          <p>
            Members share questions and experiences about exercise, speech
            therapy, and daily life. Reading and posting require an account,
            which also stores your health records online. Other members can see
            your posts and comments but not your health records.
          </p>
          <p>
            Posts appear under an alias unless you choose to show your name, and
            you can report a post or block a member. Posts are written by
            members and aren’t medical advice.
          </p>
        </Item>
      </Group>

      <Group
        id="settings"
        picture={
          <Crop
            picture={pictures.settings}
            alt="Settings in Profile. Medication reminders, appearance, and Motion Coach are under preferences, and backup and the health summary are under data and privacy."
          />
        }
      >
        <Item title="Home screen preferences" isLead>
          <p>
            Choose what appears near the top of your Home screen: medications,
            symptoms, movement, or speech.
          </p>
          <SectionLink href="/#home-order" className="link">
            <span>Try the Home screen options</span>
          </SectionLink>
        </Item>
        <Item title="Appearance and text size">
          <p>
            Use the light or dark appearance, or let the app match your phone.
            Text follows the size you’ve set on your phone.
          </p>
          <SectionLink href="/#accessibility" className="link">
            <span>Try the text sizes</span>
          </SectionLink>
        </Item>
        <Item title="Backup and export">
          <p>
            An account backs up your records online. Without one, you can export
            a backup file and restore it on another phone.
          </p>
          <SectionLink href="/support#move" className="link">
            <span>Move your records to another phone</span>
          </SectionLink>
        </Item>
        <Item title="Privacy and deletion">
          <p>
            You can export or delete your records, and withdraw your consent for
            Motion Coach or AI summaries. If you no longer want your records
            online, you can delete your account and keep them on your device.
          </p>
          <SectionLink href="/support#account" className="link">
            <span>Compare ways to delete your information</span>
          </SectionLink>
        </Item>
      </Group>

      <section className="group wrap" aria-labelledby="needs-title">
        <div className="split">
          <h2 id="needs-title" className="title">
            Using ParkiWell offline and without an account
          </h2>
          <Facts items={needs} />
        </div>
      </section>

      <Signup />
    </>
  );
}
