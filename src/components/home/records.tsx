import Link from "next/link";
import { Art } from "@/components/art";
import { pictures } from "@/lib/pictures";

/** Medications, symptoms, practice, and the summary that brings them together. */
export function Records() {
  return (
    <section className="records" aria-labelledby="records-title">
      <div className="wrap records__grid">
        <h2 id="records-title" className="title records__title">
          Records you can look back&nbsp;on.
        </h2>
        <article className="record record--medications">
          <Art
            picture={pictures.doses}
            alt="The last seven days of a medication. Filled dots are doses taken, and an open dot is a dose without a record."
            sizes="(min-width: 48rem) min(42vw, 36rem), 92vw"
            className="cut"
          />
          <h3 className="heading">Medications</h3>
          <p>
            Set a schedule and record each dose as taken or skipped, now or at
            the time you took it. Reminders follow the schedule.
          </p>
          <Link
            href="/features/medication-reminders"
            prefetch={false}
            className="link"
          >
            <span>About medication tracking</span>
          </Link>
        </article>
        <article className="record record--symptoms">
          <Art
            picture={pictures.severity}
            alt="Five severity levels drawn as rising bars, from very mild to very severe. Mild is selected."
            sizes="(min-width: 48rem) min(48vw, 42rem), 92vw"
            className="cut"
          />
          <h3 className="heading">Symptoms</h3>
          <p>
            Choose a symptom, rate it from very mild to very severe, and add a
            note. You can name symptoms of your own.
          </p>
          <Link
            href="/features/symptom-tracking"
            prefetch={false}
            className="link"
          >
            <span>About symptom tracking</span>
          </Link>
        </article>
        <article className="record record--practice">
          <Art
            picture={pictures.calendar}
            alt="A calendar of the last four weeks with five practice days filled in."
            sizes="(min-width: 48rem) min(42vw, 36rem), 92vw"
          />
          <h3 className="heading">Practice</h3>
          <p>
            Browse movement and speech videos from Parkinson’s organizations,
            and see the days you practiced.
          </p>
          <Link
            href="/features/speech-movement-practice"
            prefetch={false}
            className="link"
          >
            <span>About speech and movement practice</span>
          </Link>
        </article>
        <article className="record record--summary">
          <h3 className="title">Bring a summary to your next appointment.</h3>
          <p className="lead">
            Choose which records to include. ParkiWell puts them in a readable
            summary on your phone, and you decide who to share it with.
          </p>
          <Art
            picture={pictures.summary}
            alt="A record summary for October 5 to December 30, with the number of entries for each symptom and how severe they were. It states that it is not a clinical assessment."
            sizes="(min-width: 48rem) min(48vw, 42rem), 92vw"
            className="fade"
          />
        </article>
      </div>
    </section>
  );
}
