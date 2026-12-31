import { Crop } from "@/components/crop";
import { Priorities } from "@/components/priorities";
import { pictures } from "@/lib/pictures";

/** What each part of the timeline is, in the order of its rows. */
const rows = [
  {
    title: "Logged this morning",
    text: "A symptom and its severity.",
  },
  {
    title: "Due now",
    text: "Mark the dose as taken or skipped.",
  },
  {
    title: "Later today",
    text: "The doses that are still to come.",
  },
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
              Home brings your medications, symptoms, and practice into one
              list, so you can see what you’ve recorded and what comes next.
            </p>
          </div>
          <Crop
            picture={pictures.today}
            alt="A day on Home. A mild tremor is logged at 9:19 AM, a dose is scheduled for 11:00 AM, and two more follow at 3:00 PM and 7:00 PM."
            className="day__list"
          />
          <ul className="day__notes">
            {rows.map(({ title, text }) => (
              <li key={title}>
                <h3 className="heading">{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
        <Priorities>
          <h3 className="title">Choose what Home shows first.</h3>
          <p className="lead">
            Choose medications, symptoms, movement, or speech, and Home starts with it. Doses you need to record always stay at the top, and nothing is hidden.
          </p>
        </Priorities>
      </div>
    </section>
  );
}
