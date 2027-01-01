import Link from "next/link";
import { SectionLink } from "@/components/section-link";
import { Crop } from "@/components/crop";
import { features } from "@/content/features";
import { pictures } from "@/lib/pictures";

const kinds = [
  {
    title: "Medications",
    text: "Your dose history shows which doses you recorded as taken or skipped. A dose without an entry is listed as not recorded.",
    feature: features.medications,
  },
  {
    title: "Symptoms",
    text: "See how a symptom’s severity has changed over the last two weeks, or over as long as a year. A gap in the chart means there’s no rated entry for that day.",
    feature: features.symptoms,
  },
  {
    title: "Practice",
    text: "See which days you practiced, and open the results of earlier Motion Coach sessions.",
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
            Medication, symptom, and practice history
          </h2>
          <Crop
            picture={pictures.trend}
            alt="A chart of tremor ratings over 14 days, from very mild to moderate. Days without an entry have no dot."
            className="records__chart"
          />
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
          <h2 className="title">Prepare a summary for your next appointment</h2>
          <p className="lead">
            Choose which records to include in a health summary, then save it
            for yourself or share it with your doctor. The summary contains the
            information you recorded and isn’t a clinical assessment.
          </p>
          <SectionLink
            href={`${features.symptoms.path}#summary`}
            className="link"
          >
            <span>How health summaries work</span>
          </SectionLink>
        </div>
        <div className="sheet sheet--part">
          <Crop
            picture={pictures.records}
            alt="The symptoms in a health summary. Each one has its number of entries and how severe they were."
          />
        </div>
      </div>
    </section>
  );
}
