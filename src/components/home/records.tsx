import Link from "next/link";
import { SectionLink } from "@/components/section-link";
import { Crop } from "@/components/crop";
import { features } from "@/content/features";
import { pictures } from "@/lib/pictures";

const kinds = [
  {
    title: "Medications",
    text: "See which doses you recorded as taken or skipped, and which have no record.",
    feature: features.medications,
  },
  {
    title: "Symptoms",
    text: "Choose a symptom and see how its severity changed over weeks or months.",
    feature: features.symptoms,
  },
  {
    title: "Practice",
    text: "See which days you practiced and which sessions you completed.",
    feature: features.practice,
  },
] as const;

/** The records that build up over time, and the summary made from them. */
export function Records() {
  return (
    <section className="records" aria-labelledby="records-title">
      <div className="wrap split">
        <div>
          <h2 id="records-title" className="title">
            See your records over time.
          </h2>
          <Crop
            picture={pictures.trend}
            alt="Tremor severity over 14 days, with four entries on four days. One is severe, and the three more recent ones are mild."
            className="records__chart"
          />
          <Link href="/features" prefetch={false} className="link">
            <span>See everything ParkiWell includes</span>
          </Link>
        </div>
        <ul className="records__kinds">
          {kinds.map(({ title, text, feature }) => (
            <li key={title}>
              <div>
                <h3 className="heading">{title}</h3>
                <p>{text}</p>
              </div>
              <Link href={feature.path} prefetch={false} className="link">
                <span>{feature.link}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="wrap split split--picture records__summary">
        <div>
          <h2 className="title">Bring a summary to your next appointment.</h2>
          <p className="lead">
            Choose the records to include, read the summary, and share it with
            your care team. It lists what you recorded and doesn’t interpret it.
          </p>
          <SectionLink
            href={`${features.symptoms.path}#summary`}
            className="link"
          >
            <span>How summaries work</span>
          </SectionLink>
        </div>
        <div className="sheet sheet--part">
          <Crop
            picture={pictures.records}
            alt="Part of a health summary: 25 symptom entries on 24 days, listed by symptom and severity."
          />
        </div>
      </div>
    </section>
  );
}
