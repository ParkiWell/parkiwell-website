import { Crop } from "@/components/crop";
import { FeatureIntro } from "@/components/feature-parts";
import { SectionLink } from "@/components/section-link";
import { Severity } from "@/components/severity";
import { Signup } from "@/components/signup";
import { SummaryPage } from "@/components/summary-page";
import { features } from "@/content/features";
import { pageMetadata } from "@/lib/metadata";
import { pictures } from "@/lib/pictures";

export const metadata = pageMetadata(features.symptoms);

export default function SymptomsPage() {
  return (
    <article>
      <header className="opening">
        <div className="wrap split split--phone">
          <FeatureIntro
            feature="symptoms"
            heading="Track symptoms between appointments"
          >
            Keep a record of your symptoms and how they change over time. You
            can also bring a summary to your next appointment.
          </FeatureIntro>
          <Severity />
        </div>
      </header>

      <section className="passage">
        <div className="wrap split split--picture">
          <div className="prose">
            <h2 className="title">Record symptoms and add notes</h2>
            <p>
              Choose from common symptoms such as tremor, stiffness, balance,
              and sleep, or add your own. If you notice several at the same
              time, you can record them together and rate each one separately.
            </p>
            <p>
              A severity rating describes how a symptom affected you. It’s
              optional, and you can use your own words instead. Notes are useful
              for anything else you’d like to remember, such as what you were
              doing at the time.
            </p>
            <p>
              You can also add symptoms from earlier in the day or from previous
              days.
            </p>
          </div>
          <Crop
            picture={pictures.several}
            alt="Logging several symptoms together. Tremor, stiffness, and tiredness are selected, and the list of severities for tremor is open below them."
          />
        </div>
      </section>

      <section className="passage">
        <div className="wrap split split--picture">
          <div className="prose">
            <h2 className="title">Review how a symptom has changed</h2>
            <p>
              Select a symptom and a period of 14, 30, or 90 days, or a full
              year. For the shorter periods, each dot is the average rating of
              one day. The longer ones show averages for a week or a month, with
              a bar for the range of your ratings.
            </p>
            <p>
              A day without a rated entry has no dot. You may still have had
              symptoms that day.
            </p>
            <p>
              Once you’ve recorded enough symptoms and doses, ParkiWell also
              shows your average rating in the four hours after a dose and at
              other times. The charts are based only on what you’ve recorded.
              They can’t show what caused a change or whether a treatment is
              working.
            </p>
          </div>
          <Crop
            picture={pictures.trend}
            alt="A chart of tremor ratings over 14 days, from very mild to moderate. Days without an entry have no dot."
          />
        </div>
      </section>

      <section id="summary" className="band">
        <div className="wrap split">
          <div>
            <h2 className="title">Prepare a health summary</h2>
            <p className="lead">
              A health summary brings your symptoms, medications, and practice
              together in one document that you can bring to an appointment.
              ParkiWell creates it on your device and doesn’t send it to anyone.
            </p>
            <SectionLink href="/support#health-summary" className="link">
              <span>Instructions for creating a health summary</span>
            </SectionLink>
          </div>
          <ol className="making">
            <li>
              <h3 className="heading">Select dates and records</h3>
              <p>
                The summary can cover a period between 14 days and 12 months, or
                any dates you choose. Your name, symptom notes, and Motion Coach
                results are only included if you turn them on.
              </p>
              <Crop
                picture={pictures.include}
                alt="Choosing what a health summary includes. Symptom entries are turned on, and the name and notes are turned off."
              />
            </li>
            <li>
              <h3 className="heading">Review and share your summary</h3>
              <p>
                After you’ve looked through it, you can save the summary as a
                PDF, print it, or share it. The file isn’t encrypted, so anyone
                who receives it can read it.
              </p>
              <SummaryPage />
            </li>
          </ol>
        </div>
      </section>

      <Signup />
    </article>
  );
}
