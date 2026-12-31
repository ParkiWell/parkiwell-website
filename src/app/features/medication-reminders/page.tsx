import { AppDemo } from "@/components/app-demo";
import { PreloadArt } from "@/components/art";
import { Crop } from "@/components/crop";
import { FeatureIntro, Related } from "@/components/feature-parts";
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
    meaning: "You recorded that you took it, with the time.",
  },
  {
    name: "Scheduled",
    mark: "scheduled",
    meaning: "This dose is coming up, or it’s time for it.",
  },
  {
    name: "Skipped",
    mark: "skipped",
    meaning: "You recorded that you didn’t take it.",
  },
  {
    name: "Not recorded",
    mark: "missing",
    meaning:
      "The time has passed, and you haven’t entered anything yet. You can still do that.",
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
            heading="Keep track of your medications."
          >
            Add each medication and the times you take it. ParkiWell shows your
            next dose, can remind you when it’s time, and keeps a history of
            what you record.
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
            <h2 className="title">Set up your schedule</h2>
            <p>
              Enter the name and, if it helps, the dose or instructions. Then
              choose the times, every day or on certain days.
            </p>
            <p>
              A medication can also have no set time. It appears once on each day
              you choose, and you record it whenever you take it.
            </p>
            <h3 className="heading">Turn on reminders</h3>
            <p>
              Reminders are off until you turn them on in Profile. Your phone
              then notifies you once at each dose time, even if you’ve already
              recorded the dose. You can keep medication names out of the
              notifications, so other people don’t see them.
            </p>
          </div>
          <Crop
            picture={pictures.schedule}
            alt="The form for a medication. Morning, noon, and evening are selected as dose times, bedtime is not, and the medication repeats every day."
          />
        </div>
      </section>

      <section className="passage">
        <div className="wrap split split--picture split--turned">
          <div className="prose">
            <h2 className="title">Record a dose, or correct it later</h2>
            <p>
              When it’s time for a dose, it appears at the top of Home. Mark it
              as taken or skipped, or enter the time you took it.
            </p>
            <p>
              You can change or clear a record at any time, and add one for an
              earlier dose.
            </p>
          </div>
          <Crop
            picture={pictures.record}
            alt="The choices for a dose of Carbidopa-Levodopa scheduled for 11:00 AM: mark as taken, taken at another time, and mark as skipped."
          />
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <div>
            <h2 className="title">Skipped and not recorded are different</h2>
            <p className="lead">
              If you haven’t entered anything, ParkiWell can’t tell whether you
              took the dose. It doesn’t assume that you missed it.
            </p>
            <Crop
              picture={pictures.doses}
              alt="The last seven days of a medication, with a mark for every dose. 22 were taken, one was skipped, two are not recorded, and three are still scheduled today."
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
            <h2 className="title">Look back at your dose history</h2>
            <p>
              Each medication shows its last seven days. The full history lists
              your doses month by month, and you can filter it by medication or
              status.
            </p>
            <h3 className="heading">Take a medication off your schedule</h3>
            <p>
              If a medication is no longer part of your schedule, you can stop
              tracking it. Its scheduled doses and reminders end in ParkiWell,
              its history stays, and you can bring it back later.
            </p>
            <p>
              This only changes your records. Don’t start, stop, or change a
              medication because of something in the app. Follow the instructions
              from your prescriber and pharmacist.
            </p>
          </div>
          <Crop
            picture={pictures.statuses}
            alt="Three doses from yesterday in the dose history. The one for 11:00 AM was taken at 11:11 AM, the one for 3:00 PM was skipped, and the one for 7:00 PM is not recorded."
          />
        </div>
      </section>

      <section className="passage">
        <div className="wrap split">
          <h2 className="title">What reminders can’t do</h2>
          <div className="prose">
            <p>
              Reminders depend on your phone. They can be late or fail to
              appear, for example when the phone is off or notifications are
              blocked. Don’t rely on ParkiWell as your only reminder for a
              medication that has to be taken on time.
            </p>
            <SectionLink href="/support#no-reminders" className="link">
              <span>What to check if a reminder doesn’t arrive</span>
            </SectionLink>
          </div>
        </div>
      </section>

      <Related
        feature="symptoms"
        reason="Recorded doses and symptoms can go in the same appointment summary."
        help={{ id: "hide-names", question: "Hide medication names on the lock screen" }}
      />
      <Signup />
    </article>
  );
}
