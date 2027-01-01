import { AppDemo } from "@/components/app-demo";
import { PreloadArt } from "@/components/art";
import { Crop } from "@/components/crop";
import { FeatureIntro } from "@/components/feature-parts";
import { DoseMark } from "@/components/icons";
import { phoneWidth } from "@/components/phone";
import { SectionLink } from "@/components/section-link";
import { Signup } from "@/components/signup";
import { features } from "@/content/features";
import { screens } from "@/content/screens";
import { pageMetadata } from "@/lib/metadata";
import { pictures } from "@/lib/pictures";

export const metadata = pageMetadata(features.medications);

/** The four statuses in the app. The last two are easy to confuse. */
const statuses = [
  {
    name: "Taken",
    mark: "taken",
    meaning: "You recorded that you took the dose, and when.",
  },
  {
    name: "Scheduled",
    mark: "scheduled",
    meaning: "The dose is coming up, or it’s due now.",
  },
  {
    name: "Skipped",
    mark: "skipped",
    meaning: "You recorded that you didn’t take the dose.",
  },
  {
    name: "Not recorded",
    mark: "missing",
    meaning:
      "The scheduled time has passed without an entry. You can still add one.",
  },
] as const;

export default function MedicationsPage() {
  return (
    <article>
      <header className="opening">
        <PreloadArt picture={screens.health.picture} sizes={phoneWidth} />
        <div className="wrap split split--phone">
          <FeatureIntro
            feature="medications"
            heading="Medication reminders and dose history"
          >
            Keep your medication schedule in one place and see which dose is
            coming up next. Record doses as you take them, and you’ll have a
            history to look back on when you or your doctor have a question.
          </FeatureIntro>
          <AppDemo
            start={["health"]}
            offers={["dose"]}
            coachHref={features.coach.path}
          />
        </div>
      </header>

      <section className="passage">
        <div className="wrap split split--picture">
          <div className="prose">
            <h2 className="title">Set up a medication schedule</h2>
            <p>
              Add a medication by name, and include the dose or instructions if
              you’d like to see them with it. Then choose its schedule: set
              times on every day or only on certain days, once a day at any
              time, or as needed.
            </p>
            <p>
              If your prescription changes, update the schedule. The change
              applies from then on, and doses you’ve already recorded stay the
              same.
            </p>
            <h3 className="heading">Get reminders</h3>
            <p>
              Reminders are off until you turn them on under Medication
              reminders in Profile. Your phone then notifies you at each
              scheduled time. If you take a medication once a day at any time,
              you choose when its reminder arrives. As-needed medications don’t
              have reminders.
            </p>
            <p>
              You can hide medication names so that other people can’t read them
              on your lock screen.
            </p>
            <SectionLink href="/support#hide-names" className="link">
              <span>How to hide medication names</span>
            </SectionLink>
          </div>
          <Crop
            picture={pictures.schedule}
            alt="The schedule of a medication, set to certain times. Morning is selected, and noon, evening, bedtime, or another time can be added."
          />
        </div>
      </section>

      <section className="passage">
        <div className="wrap split split--picture split--turned">
          <div className="prose">
            <h2 className="title">Record and correct doses</h2>
            <p>
              A dose moves to the top of Home an hour before it’s scheduled. You
              can mark it as taken or skipped there, or enter a different time
              if you took it earlier.
            </p>
            <p>
              If you made a mistake, open the dose again to change the time or
              remove the record. To add a dose from another day, use “Record a
              dose” in the Health tab.
            </p>
          </div>
          <Crop
            picture={pictures.record}
            alt="The options for a dose scheduled for 9:30 AM: mark as taken, record a different time, or mark as skipped."
          />
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <div>
            <h2 className="title">What each dose status means</h2>
            <p className="lead">
              A dose is only listed as skipped if you recorded it that way.
              Without an entry, ParkiWell can’t know whether you took it, so the
              dose is listed as not recorded.
            </p>
            <Crop
              picture={pictures.doses}
              alt="One medication over the last seven days: 27 doses taken, one skipped, three not recorded, and the rest of today’s doses scheduled."
              className="statuses__picture"
            />
          </div>
          <dl className="statuses">
            {statuses.map(({ name, mark, meaning }) => (
              <div key={name}>
                <dt>
                  <DoseMark status={mark} />
                  {name}
                </dt>
                <dd>{meaning}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="passage">
        <div className="wrap split split--picture">
          <div className="prose">
            <h2 className="title">Review your dose history</h2>
            <p>
              Each medication has a chart of its last seven days. The full
              history goes back month by month, and you can narrow it down to
              one medication or one status, such as the doses you skipped.
            </p>
            <p>
              Before an appointment, you can include your doses and medication
              list in a health summary.
            </p>
            <SectionLink
              href={`${features.symptoms.path}#summary`}
              className="link"
            >
              <span>How health summaries work</span>
            </SectionLink>
            <h3 className="heading">Stop tracking a medication</h3>
            <p>
              If a medication is no longer part of your prescribed schedule, you
              can stop tracking it. ParkiWell removes its upcoming doses and
              reminders and keeps the doses you’ve recorded. You can resume
              tracking later.
            </p>
            <p>
              This only affects ParkiWell. Talk with your prescriber or
              pharmacist before you start, stop, or change a medication.
            </p>
          </div>
          <Crop
            picture={pictures.statuses}
            alt="Three doses in the dose history. One is skipped, one was taken at 4:39 PM, and one is not recorded."
          />
        </div>
      </section>

      <section className="passage">
        <div className="wrap split">
          <h2 className="title">Reminder limitations</h2>
          <div className="prose">
            <p>
              Reminders depend on your phone. They can arrive late or not at
              all, for example if the phone is off or notifications are blocked.
              If a medication has to be taken at an exact time, don’t rely on
              ParkiWell as your only reminder.
            </p>
            <SectionLink href="/support#no-reminders" className="link">
              <span>What to check if a reminder doesn’t arrive</span>
            </SectionLink>
          </div>
        </div>
      </section>

      <Signup />
    </article>
  );
}
