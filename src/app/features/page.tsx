import Link from "next/link";
import { Crop } from "@/components/crop";
import { SectionLink } from "@/components/section-link";
import { Signup } from "@/components/signup";
import { features, type FeatureName } from "@/content/features";
import { pageMetadata } from "@/lib/metadata";
import { pictures } from "@/lib/pictures";

export const metadata = pageMetadata({
  title: "Features",
  description:
    "See how ParkiWell helps you track Parkinson's medications and symptoms, practice speech and movement, and share a summary with your care team.",
  path: "/features",
});

const groups = [
  { id: "practice", label: "Movement and speech" },
  { id: "medications", label: "Medications" },
  { id: "symptoms", label: "Symptoms and summaries" },
  { id: "community", label: "Community and resources" },
  { id: "settings", label: "Backup and settings" },
] as const;

const FeatureLink = ({ feature }: { feature: FeatureName }) => (
  <Link href={features[feature].path} prefetch={false} className="link">
    <span>{features[feature].link}</span>
  </Link>
);

export default function FeaturesPage() {
  return (
    <>
      <header className="opening opening--words">
        <div className="wrap">
          <div className="intro">
            <h1 className="page-title">
              Medications, symptoms, and practice in one app.
            </h1>
            <p className="lead">
              Start with the part that’s most useful to you. You don’t have to use the others.
            </p>
          </div>
          <nav aria-label="On this page">
            <ul className="jumps">
              {groups.map(({ id, label }) => (
                <li key={id}>
                  <SectionLink href={`#${id}`}>{label}</SectionLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <section id="practice" className="group" aria-labelledby="practice-title">
        <div className="wrap">
          <h2 id="practice-title" className="title">
            Movement and speech practice
          </h2>
          <div className="group__lead sky">
            <div>
              <h3 className="title">Motion Coach</h3>
              <p className="lead">
                Exercise in front of your phone. Motion Coach counts your
                repetitions, gives feedback as you move, and shows a report when
                you finish a single exercise.
              </p>
              <FeatureLink feature="coach" />
            </div>
            <Crop
              picture={pictures.live}
              alt="Motion Coach during arm raises. Lines follow the instructor’s arms, and a ring around the picture fills as they go up."
            />
          </div>
          <div className="split split--picture">
            <div className="prose">
              <h3 className="heading">Practice videos and goals</h3>
              <p>
                Follow movement and speech videos from organizations such as the
                Parkinson’s Foundation. Set a weekly goal if you want one, and log
                other activity such as a walk.
              </p>
              <FeatureLink feature="practice" />
            </div>
            <Crop
              picture={pictures.ways}
              alt="Ways to practice in the app: Motion Coach exercises, Motion Coach routines, movement videos, and speech videos."
            />
          </div>
        </div>
      </section>

      <div className="wrap group-pair">
        <section id="medications" className="group" aria-labelledby="medications-title">
          <h2 id="medications-title" className="title">
            Medications and reminders
          </h2>
          <p>
            Add your dose times, turn on reminders, and record each dose as taken
            or skipped. Your dose history shows what you recorded, month by month.
          </p>
          <FeatureLink feature="medications" />
          <Crop
            picture={pictures.doses}
            alt="The last seven days of a medication. 24 doses are marked as taken, and three scheduled doses on Wednesday have no record yet."
          />
        </section>
        <section id="symptoms" className="group" aria-labelledby="symptoms-title">
          <h2 id="symptoms-title" className="title">
            Symptoms and summaries
          </h2>
          <p>
            Log a symptom with its severity and an optional note, then follow it
            over weeks or months. When you have an appointment, choose the records
            you want in a summary.
          </p>
          <FeatureLink feature="symptoms" />
          <Crop
            picture={pictures.trend}
            alt="Tremor severity over 14 days, with four entries on four days. One is severe, and the three more recent ones are mild."
          />
        </section>
      </div>

      <section id="community" className="group" aria-labelledby="community-title">
        <div className="wrap split split--picture split--turned">
          <div className="prose">
            <h2 id="community-title" className="title">
              Community and resources
            </h2>
            <h3 className="heading">Resources for everyone</h3>
            <p>
              Call the Parkinson’s Foundation Helpline, look for a specialist, or
              find daily living guides, events, and support groups. You don’t need
              an account. The phone numbers are for people in the United States.
            </p>
            <h3 className="heading">A community you can choose to join</h3>
            <p>
              Ask questions and read what other members share. You post under an
              alias unless you choose to show your name. The community needs an
              account, and creating one also stores your health records online.
            </p>
          </div>
          <Crop
            picture={pictures.resources}
            alt="Resources in the app: the Parkinson’s Foundation Helpline, a way to find a specialist, daily living guides, exercise videos, and Parkinson’s research."
          />
        </div>
      </section>

      <section id="settings" className="band" aria-labelledby="settings-title">
        <div className="wrap">
          <h2 id="settings-title" className="title">
            Backup, privacy, and settings
          </h2>
          <div className="pairs">
            <div>
              <h3 className="heading">Backup</h3>
              <p>
                Create an account for online backup, or export a backup file and
                keep it yourself. Restoring a file adds missing records and
                doesn’t change the ones you already have. Weekly goals you’ve set yourself stay the same.
              </p>
            </div>
            <div>
              <h3 className="heading">Home</h3>
              <p>
                Choose whether Home leads with medications, symptoms, movement, or
                speech. Doses you need to record always come first.
              </p>
            </div>
            <div>
              <h3 className="heading">Appearance</h3>
              <p>
                Choose light, dark, or the same setting as your phone. Text
                follows the size you’ve set on your phone.
              </p>
            </div>
            <div>
              <h3 className="heading">Privacy</h3>
              <p>
                Your records stay on your device unless you create an account or
                share them yourself.
              </p>
              <Link href="/privacy" className="link">
                <span>Read the Privacy Policy</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Signup />
    </>
  );
}
