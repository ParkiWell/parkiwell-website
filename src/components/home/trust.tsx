import Link from "next/link";
import { Art } from "@/components/art";
import { pictures } from "@/lib/pictures";

const facts = [
  {
    title: "Stored on your device",
    text: "Your health records are encrypted and stored on your device. They’re available without an internet connection.",
  },
  {
    title: "Backup is up to you",
    text: "Create an account if you want your records backed up. ParkiWell asks for your consent before it stores health records online.",
  },
  {
    title: "No ads",
    text: "ParkiWell doesn’t show ads or sell your personal information. Practice videos play from YouTube, which may show its own.",
  },
  {
    title: "Export or delete",
    text: "You can export your records to a file, and delete your records and your account in the app.",
  },
];

export function Privacy() {
  return (
    <section id="privacy" className="privacy" aria-labelledby="privacy-title">
      <div className="wrap privacy__grid">
        <div>
          <h2 id="privacy-title" className="title">
            You can use ParkiWell without an account.
          </h2>
          <Link href="/privacy" className="link mt-5">
            <span>Read the Privacy Policy</span>
          </Link>
        </div>
        <dl>
          {facts.map((fact) => (
            <div key={fact.title}>
              <dt className="heading">{fact.title}</dt>
              <dd>{fact.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function Access() {
  return (
    <section className="access" aria-labelledby="access-title">
      <div className="wrap">
        <div className="access__intro">
          <h2 id="access-title" className="title">
            Made to be easy to see and use.
          </h2>
          <p className="lead">
            The app follows your phone’s text size and contrast settings. Its
            buttons are large and well spaced, and it works with screen readers
            and reduced motion.
          </p>
        </div>
        <div className="access__views">
          <figure>
            <Art
              picture={pictures.dose}
              alt="A dose that is due, at the standard text size."
              sizes="(min-width: 48rem) min(43vw, 36rem), 92vw"
            />
            <figcaption>Standard text</figcaption>
          </figure>
          <figure className="access__large">
            <Art
              picture={pictures["text-large"]}
              alt="The same dose at the largest text size. The words are much larger and wrap onto more lines."
              sizes="(min-width: 48rem) min(43vw, 36rem), 92vw"
              className="fade"
            />
            <figcaption>Largest text</figcaption>
          </figure>
          <figure>
            <Art
              picture={pictures.contrast}
              alt="Three buttons on Home with strong outlines."
              sizes="(min-width: 48rem) min(43vw, 36rem), 92vw"
              className="cut"
            />
            <figcaption>Increased contrast</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

export function Origin() {
  return (
    <section className="origin">
      <div className="wrap">
        <p className="origin__text">
          ParkiWell began with my grandmother’s Parkinson’s diagnosis. I wanted
          the everyday parts of care, the medications, the symptoms, and the
          exercises, to be easier to keep track of.
        </p>
        <p className="small">Jesse Chen, who makes ParkiWell</p>
      </div>
    </section>
  );
}
