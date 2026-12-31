import { PreloadArt } from "@/components/art";
import { Crop } from "@/components/crop";
import { FeatureIntro, Related } from "@/components/feature-parts";
import { Severity } from "@/components/severity";
import { Signup } from "@/components/signup";
import { SummaryPage } from "@/components/summary-page";
import { features } from "@/content/features";
import { screens } from "@/content/screens";
import { pageMetadata } from "@/lib/metadata";
import { pictures } from "@/lib/pictures";

export const metadata = pageMetadata(features.symptoms);

export default function SymptomsPage() {
  return (
    <article>
      <header className="opening">
        <PreloadArt picture={screens["log-2"].picture} sizes="25.25rem" />
        <div className="wrap split split--phone">
          <FeatureIntro
            feature="symptoms"
            heading="Track your symptoms over time."
          >
            Log a symptom when you notice it, look back over weeks or months,
            and bring a summary to your next appointment.
          </FeatureIntro>
          <Severity />
        </div>
      </header>

      <section className="passage">
        <div className="wrap split split--picture">
          <div className="prose">
            <h2 className="title">Add what you want to remember</h2>
            <p>
              Choose a common symptom, such as tremor, stiffness, slowness,
              balance, or sleep, or add your own. The five levels run from
              barely noticeable to severe enough to prevent daily activities.
            </p>
            <p>
              A note can say what was going on. If you’re logging something from
              earlier, change the date and time.
            </p>
          </div>
          <Crop
            picture={pictures.entries}
            alt="Recent symptoms: a mild tremor today at 9:19 AM, moderate stiffness yesterday, and a mild tremor on Monday."
          />
        </div>
      </section>

      <section className="passage">
        <div className="wrap split split--picture">
          <div className="prose">
            <h2 className="title">See how a symptom changes</h2>
            <p>
              Choose a symptom and look at its severity over 14 days, 3 months,
              or a year. In the 14-day view, each dot is a day when you logged
              it.
            </p>
            <h3 className="heading">What a gap means</h3>
            <p>
              A gap means that no entry was made. You may still have had
              symptoms that day.
            </p>
            <h3 className="heading">What the chart can’t tell you</h3>
            <p>
              It shows what you recorded. It doesn’t explain what caused a
              symptom or whether a treatment works.
            </p>
          </div>
          <Crop
            picture={pictures.trend}
            alt="Tremor severity over 14 days, with four entries on four days. One is severe, and the three more recent ones are mild."
          />
        </div>
      </section>

      <section id="summary" className="band">
        <div className="wrap split">
          <div>
            <h2 className="title">Share a summary</h2>
            <p className="lead">
              Turn your records into a summary that you can bring to an appointment.
            </p>
          </div>
          <ol className="making">
            <li>
              <h3 className="heading">Choose what to include</h3>
              <p>
                Pick a time period, then select symptom entries, symptom notes,
                recorded doses, or completed practice sessions.
              </p>
              <Crop
                picture={pictures.include}
                alt="The records to include in a summary. Symptom entries and recorded doses are on. Symptom notes and completed practice sessions are off."
              />
            </li>
            <li>
              <h3 className="heading">Read it, then share it</h3>
              <p>
                ParkiWell creates the summary on your device. It lists your own
                records and isn’t a clinical assessment. The file isn’t
                encrypted, so anyone who has it can read it.
              </p>
              <SummaryPage />
            </li>
          </ol>
        </div>
      </section>

      <Related
        feature="medications"
        reason="Recorded doses can go in the same summary as your symptoms."
        help={{ id: "move", question: "Move your records to another phone" }}
      />
      <Signup />
    </article>
  );
}
