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
    "See what ParkiWell includes: medication reminders, symptom tracking, Motion Coach, guided videos, health summaries, backup, and resources.",
  path: "/features",
});

/** The four parts of the app, in the order on the page. */
const groups = [
  {
    id: "daily",
    title: "Daily organization",
    text: "Medications, symptoms, and health summaries",
  },
  {
    id: "practice",
    title: "Movement and speech",
    text: "Motion Coach, videos, and goals",
  },
  {
    id: "community",
    title: "Resources and community",
    text: "Helplines, guides, and other members",
  },
  {
    id: "settings",
    title: "Personalization and data",
    text: "The order of Home, appearance, and backup",
  },
] as const;

/** What works when something is missing or turned off. */
const needs = [
  {
    icon: Account,
    name: "Without an account",
    text: "Everything works except online backup, the community, and AI summaries.",
  },
  {
    icon: Camera,
    name: "Without the camera",
    text: "You can follow videos and do single exercises, without counting or feedback.",
  },
  {
    icon: Signal,
    name: "Without internet",
    text: "Records and Motion Coach work. Videos, backup, and other online parts don’t.",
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
            <h1 className="page-title">What you can do with ParkiWell.</h1>
            <p className="lead">
              Use the parts that fit your day, and leave the rest.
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
            picture={pictures.week}
            alt="This week on Home: 14 doses taken, three symptom entries on three days, and no movement or speech sessions yet, next to weekly goals of four and three."
          />
        }
      >
        <Item title="Medications and reminders" isLead>
          <p>
            Enter each medication with its times and turn on reminders. Record
            every dose as taken or skipped, and look back month by month.
          </p>
          <FeatureLink feature="medications" />
        </Item>
        <Item title="Symptom tracking">
          <p>
            Log a symptom with its severity and an optional note, then see how
            it changes over weeks or months.
          </p>
          <FeatureLink feature="symptoms" />
        </Item>
        <Item title="Health summaries">
          <p>
            Choose the records you’d like to share with your care team, and read
            the summary before you send it.
          </p>
          <SectionLink
            href={`${features.symptoms.path}#summary`}
            className="link"
          >
            <span>How summaries work</span>
          </SectionLink>
        </Item>
      </Group>

      <Group
        id="practice"
        picture={
          <Phone>
            <Art
              picture={pictures["exercise-peak"]}
              alt="Motion Coach during seated arm raises. The arms are at shoulder height, and the ring around the picture is full."
              sizes={phoneWidth}
            />
          </Phone>
        }
      >
        <Item title="Motion Coach" isLead>
          <p>
            Follow a seated or standing exercise while your phone counts
            repetitions and gives live feedback. Do one exercise with a full
            report, or a short routine of several.
          </p>
          <FeatureLink feature="coach" />
        </Item>
        <Item title="Movement and speech videos">
          <p>
            Follow videos from organizations such as the Parkinson’s Foundation,
            and filter them by length.
          </p>
          <FeatureLink feature="practice" />
        </Item>
        <Item title="Practice history and goals">
          <p>
            See which days you practiced, set optional weekly goals, and log
            other activities, such as walks.
          </p>
        </Item>
      </Group>

      <Group
        id="community"
        picture={
          <Crop
            picture={pictures.resources}
            alt="Resources in the app: the Parkinson’s Foundation Helpline, a way to find a specialist, and daily living guides."
          />
        }
      >
        <Item title="Helplines and guides" isLead>
          <p>
            Call the Parkinson’s Foundation Helpline, look for a specialist, or
            find daily living guides, events, and support groups. You don’t need
            an account. The phone numbers are for people in the United States.
          </p>
        </Item>
        <Item title="Community">
          <p>
            Ask questions and read what other members share. Taking part is
            optional and needs an account, which also stores your health records
            online. Posts appear under an alias unless you choose to show your
            name.
          </p>
        </Item>
      </Group>

      <Group
        id="settings"
        picture={
          <Crop
            picture={pictures.account}
            alt="A note in the profile that records are saved only on this device, with buttons to create an account or sign in."
          />
        }
      >
        <Item title="The order of Home" isLead>
          <p>
            Choose what appears first: medications, symptoms, movement, or
            speech. You can mark other areas as important too.
          </p>
          <SectionLink href="/#home-order" className="link">
            <span>Try the order of Home</span>
          </SectionLink>
        </Item>
        <Item title="Appearance and text size">
          <p>
            Use light or dark appearance, and the text size set on your phone.
          </p>
          <SectionLink href="/#accessibility" className="link">
            <span>Try the text sizes</span>
          </SectionLink>
        </Item>
        <Item title="Backup and export">
          <p>
            Create an account for online backup, or export a backup file and
            keep it yourself.
          </p>
          <SectionLink href="/support#move" className="link">
            <span>Move your records to another phone</span>
          </SectionLink>
        </Item>
        <Item title="Privacy controls">
          <p>
            Export or delete your records in the app. You can also stop storing them online, which deletes your account.
          </p>
          <Link href="/privacy" className="link">
            <span>Read the Privacy Policy</span>
          </Link>
        </Item>
      </Group>

      <section className="group wrap" aria-labelledby="needs-title">
        <div className="split">
          <h2 id="needs-title" className="title">
            What each part needs
          </h2>
          <Facts items={needs} />
        </div>
      </section>

      <Signup />
    </>
  );
}
