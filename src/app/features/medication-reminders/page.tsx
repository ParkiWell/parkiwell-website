import { AppDemo } from "@/components/app-demo";
import { PreloadArt } from "@/components/art";
import { Crop } from "@/components/crop";
import { FeatureIntro, Related } from "@/components/feature-parts";
import { Signup } from "@/components/signup";
import { features } from "@/content/features";
import { screens } from "@/content/screens";
import { pageMetadata } from "@/lib/metadata";
import { pictures } from "@/lib/pictures";

export const metadata = pageMetadata(features.medications);

const phoneSizes = "18rem";

const states = [
  { name: "Scheduled", meaning: "The dose is due or still to come." },
  { name: "Taken", meaning: "You recorded that you took it, with the time." },
  { name: "Skipped", meaning: "You recorded that you didn’t take it." },
  {
    name: "Not recorded",
    meaning:
      "ParkiWell has no record for the dose. It doesn’t assume that you missed it.",
  },
];

export default function MedicationsPage() {
  return (
    <article>
      <header className="opening">
        <PreloadArt picture={screens.health.picture} sizes={phoneSizes} />
        <div className="wrap">
          <FeatureIntro
            feature="medications"
            heading="A clearer view of your medication schedule."
          >
            Add your medications and the times you take them. ParkiWell shows
            which dose is next, can remind you when it’s time, and keeps a
            history of what you recorded.
          </FeatureIntro>
          <AppDemo
            start={["health"]}
            offers={["dose"]}
            coachHref={features.coach.path}
            pose={{ turn: -11, tilt: 2, sweep: 12, lean: 0.5 }}
            sizes={phoneSizes}
          />
        </div>
      </header>

      <section className="passage">
        <div className="wrap split split--picture">
          <div className="prose">
            <h2 className="title">Record each dose</h2>
            <p>
              When a dose is due, it appears at the top of Home. Mark it as taken
              or skipped, or enter the time you took it. You can correct a record
              or undo it later.
            </p>
            <h3 className="heading">What each status means</h3>
            <dl className="states">
              {states.map(({ name, meaning }) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{meaning}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Crop
            picture={pictures.medication}
            alt="A medication in ParkiWell. The dose scheduled for 11:00 AM is at the top with a Mark as taken button. Below it are the other doses of the day, at 7:00 AM, 3:00 PM, and 7:00 PM, and the schedule of four times a day."
          />
        </div>
      </section>

      <section className="passage">
        <div className="wrap split split--picture split--turned">
          <div className="prose">
            <h2 className="title">Review your dose history</h2>
            <p>
              Each medication shows its last seven days. The full history lists
              your doses month by month, and you can filter it by medication or
              status. If you stop taking a medication, its history stays, and you
              can start it again.
            </p>
            <p>
              Don’t start, stop, or change a medication because of something in
              the app. Follow the instructions from your prescriber and
              pharmacist.
            </p>
          </div>
          <Crop
            picture={pictures.doses}
            alt="The last seven days of a medication. 24 doses are marked as taken, and three scheduled doses on Wednesday have no record yet."
          />
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <h2 className="title">Set medication reminders</h2>
          <div className="prose">
            <p>
              Turn on reminders in Profile, and your phone notifies you at each
              dose time, every day or on the days you choose. A medication
              without a set time uses one default time that you can change. You can leave medication names out of reminders, so other people don’t see them.
            </p>
            <h3 className="heading">What reminders can’t do</h3>
            <p>
              Reminders depend on your phone. They can be late or fail to appear,
              for example when the phone is off or notifications are blocked.
              Don’t rely on ParkiWell as your only reminder for a medication that
              has to be taken on time.
            </p>
          </div>
        </div>
      </section>

      <Related
        items={[
          {
            feature: "symptoms",
            reason: "Log how you feel, and include both in one summary.",
          },
          {
            feature: "practice",
            reason: "Find movement and speech videos to follow.",
          },
        ]}
      />
      <Signup />
    </article>
  );
}
