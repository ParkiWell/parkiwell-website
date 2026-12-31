import { Crop } from "@/components/crop";
import { Priorities } from "@/components/priorities";
import { pictures } from "@/lib/pictures";

/** What each part of the timeline is, in the order of its rows. */
const rows = [
  { title: "What you’ve logged" },
  { title: "A dose to record", text: "Mark it as taken or skipped." },
  { title: "Upcoming doses" },
];

/** How ParkiWell fits into a day, and how Home adapts to a person. */
export function Day() {
  return (
    <section id="day" className="day" aria-labelledby="day-title">
      <div className="wrap">
        <div className="day__grid">
          <div className="day__intro">
            <h2 id="day-title" className="title">
              Your day at a glance.
            </h2>
            <p className="lead">
              The app’s Home screen lists today’s doses, symptoms, and practice
              in order, so you can see what you’ve recorded and what comes next.
            </p>
          </div>
          <Crop
            picture={pictures.today}
            alt="A day on Home. A mild tremor is logged at 9:19 AM, a dose is scheduled for 11:00 AM, and another one follows at 3:00 PM."
            className="day__list"
          />
          <ul className="day__notes">
            {rows.map(({ title, text }) => (
              <li key={title}>
                <h3 className="heading">{title}</h3>
                {text && <p>{text}</p>}
              </li>
            ))}
          </ul>
        </div>
        <Priorities>
          <h3 className="subtitle">Choose what appears first on Home.</h3>
          <p className="lead">
            Your next dose stays at the top, and the area you choose comes right after it. Everything else stays available further down.
          </p>
        </Priorities>
      </div>
    </section>
  );
}
