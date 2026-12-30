import { Art } from "@/components/art";
import { pictures } from "@/lib/pictures";

/** How Home brings the parts of the app together. */
export function Today() {
  return (
    <section className="today">
      <div className="wrap">
        <div className="today__intro">
          <h2 className="title">
            Home shows the next dose, the rest of today, and your week.
          </h2>
        </div>
        <div className="today__stage">
          <div className="today__plane">
          <Art
            picture={pictures.dose}
            alt="A dose of Carbidopa-Levodopa scheduled for 11:00 AM, with a button to mark it as taken."
            sizes="(min-width: 48rem) min(43vw, 31rem), 92vw"
            className="today__dose"
          />
          <Art
            picture={pictures.today}
            alt="Today's timeline. A mild tremor was recorded at 9:19 AM, a line marks the current time, and doses are scheduled for 3:00 PM and 7:00 PM."
            sizes="(min-width: 48rem) min(47vw, 34rem), 92vw"
            className="today__schedule cut"
          />
          <Art
            picture={pictures.week}
            alt="This week in numbers: 14 doses taken, three symptom entries, and the movement and speech sessions completed toward each goal."
            sizes="(min-width: 48rem) min(43vw, 31rem), 92vw"
            className="today__week"
          />
          </div>
        </div>
        <div className="today__notes">
          <div>
            <h3 className="heading">Record a dose from Home</h3>
            <p>
              A dose that is due appears at the top. Mark it as taken, or record
              it as skipped or taken at another time.
            </p>
          </div>
          <div>
            <h3 className="heading">Choose what you see first</h3>
            <p>
              Pick medications, symptoms, movement, or speech during setup, and
              Home puts it first. Everything else stays available.
            </p>
          </div>
          <div>
            <h3 className="heading">Set goals if you want them</h3>
            <p>
              Decide how many movement and speech sessions you’d like to
              complete each week, or leave the goals off.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
