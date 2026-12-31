import { Crop } from "@/components/crop";
import { FeatureIntro, Related } from "@/components/feature-parts";
import { Severity } from "@/components/severity";
import { Signup } from "@/components/signup";
import { SummarySheet } from "@/components/summary-sheet";
import { features } from "@/content/features";
import { pageMetadata } from "@/lib/metadata";
import { pictures } from "@/lib/pictures";

export const metadata = pageMetadata(features.symptoms);

export default function SymptomsPage() {
  return (
    <article>
      <header className="opening opening--level">
        <div className="wrap">
          <FeatureIntro
            feature="symptoms"
            heading="Track your symptoms over time."
          >
            Log a symptom when you notice it, follow it over weeks or months, and
            bring a summary to your next appointment.
          </FeatureIntro>
          <Severity />
        </div>
      </header>

      <section className="passage">
        <div className="wrap split split--picture">
          <div className="prose">
            <h2 className="title">Log a symptom</h2>
            <p>
              Choose a common symptom, such as tremor, stiffness, slowness,
              balance, or sleep, or add your own. Rate its severity from very mild
              to very severe. Notes are optional, and you can change the date and
              time if you’re logging something from earlier.
            </p>
          </div>
          <Crop
            picture={pictures.entries}
            alt="Recent symptoms: a mild tremor today at 9:19 AM, moderate stiffness yesterday, and a mild tremor on Monday."
          />
        </div>
      </section>

      <section className="passage">
        <div className="wrap split split--picture split--turned">
          <div className="prose">
            <h2 className="title">Follow one symptom at a time</h2>
            <p>
              Choose a symptom and see its severity over 14 days, 3 months, or a
              year. The chart shows how many entries it’s based on. A gap means
              that nothing was recorded, and it doesn’t tell you whether you had
              symptoms that day.
            </p>
            <p>
              ParkiWell describes what you recorded. It doesn’t explain what
              caused a symptom or whether a treatment works.
            </p>
          </div>
          <Crop
            picture={pictures.trend}
            alt="Tremor severity over 14 days, with four entries on four days. One is severe, and the three more recent ones are mild."
          />
        </div>
      </section>

      <section id="summary" className="band">
        <div className="wrap split split--summary">
          <div className="prose">
            <h2 className="title">Share a summary</h2>
            <p>
              Choose a period and select what to include: symptom entries, symptom
              notes, recorded doses, or completed practice sessions. ParkiWell
              creates a plain text summary on your phone, and you can read it
              before you share it.
            </p>
            <p>
              The file isn’t encrypted, so anyone who has it can read it. A
              summary lists your own records and isn’t a clinical assessment.
            </p>
          </div>
          <SummarySheet />
        </div>
      </section>

      <Related
        items={[
          {
            feature: "medications",
            reason: "Record your doses, and include both in one summary.",
          },
          {
            feature: "coach",
            reason: "Exercise with feedback from your phone’s camera.",
          },
        ]}
      />
      <Signup />
    </article>
  );
}
