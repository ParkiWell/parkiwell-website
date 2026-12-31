import Link from "next/link";
import { Crop } from "@/components/crop";
import { SummarySheet } from "@/components/summary-sheet";
import { pictures } from "@/lib/pictures";

const kinds = [
  {
    title: "Medications",
    text: "Set reminders, record doses as taken or skipped, and look back at your history. You can also enter the time you took an earlier dose.",
    href: "/features/medication-reminders",
    link: "Learn about medication reminders",
    picture: pictures.doses,
    alt: "The last seven days of a medication. 24 doses are marked as taken, and three scheduled doses on Wednesday have no record yet.",
  },
  {
    title: "Symptoms",
    text: "Log a symptom, rate its severity, and follow it over weeks or months. You can also add notes and symptoms of your own.",
    href: "/features/symptom-tracking",
    link: "Explore symptom tracking",
    picture: pictures.trend,
    alt: "Tremor severity over 14 days, with four entries on four days. One is severe, and the three more recent ones are mild.",
  },
  {
    title: "Practice",
    text: "Follow movement and speech videos from organizations such as the Parkinson’s Foundation, and look back at the sessions you’ve completed.",
    href: "/features/speech-movement-practice",
    link: "See how practice works",
    picture: pictures.calendar,
    alt: "A calendar of four weeks with seven practice days filled in.",
  },
] as const;

/** The records that build up over time, and the summary made from them. */
export function Records() {
  return (
    <section className="records" aria-labelledby="records-title">
      <div className="wrap">
        <h2 id="records-title" className="title">
          See your records over time.
        </h2>
        <ul className="records__kinds">
          {kinds.map(({ title, text, href, link, picture, alt }) => (
            <li key={title}>
              <div className="records__picture">
                <Crop picture={picture} alt={alt} />
              </div>
              <h3 className="heading">{title}</h3>
              <p>{text}</p>
              <Link href={href} prefetch={false} className="link">
                <span>{link}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="records__summary">
          <div>
            <h2 className="title">Bring a summary to your next appointment.</h2>
            <p className="lead">
              Choose which records to include, review the summary on your phone,
              and share it with your care team. It lists what you recorded and
              doesn’t interpret it.
            </p>
            <Link
              href="/features/symptom-tracking#summary"
              prefetch={false}
              className="link"
            >
              <span>How summaries work</span>
            </Link>
          </div>
          <SummarySheet />
        </div>
        <p className="records__more">
          ParkiWell also has{" "}
          <Link href="/features#community" prefetch={false} className="inline-link">
            helplines, daily living guides, and an optional community
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
