import { Crop } from "@/components/crop";
import { Priorities } from "@/components/priorities";
import { pictures } from "@/lib/pictures";

/** How Home brings a day together, and how it adapts to a person. */
export function Day() {
  return (
    <section id="day" className="day" aria-labelledby="day-title">
      <div className="wrap">
        <div className="day__grid">
          <div>
            <h2 id="day-title" className="title">
              Today’s doses, symptoms, and practice
            </h2>
            <p className="lead">
              See your upcoming medication doses alongside the symptoms and
              activities you’ve recorded today. You can mark a dose as taken
              without leaving Home.
            </p>
          </div>
          <Crop
            picture={pictures.today}
            alt="A day on Home. The morning’s doses, a speech video, and a mild tremor are recorded. The 9:30 AM dose is due, and the next one is scheduled for 1:00 PM."
          />
        </div>
        <Priorities>
          <h3 className="subtitle">Home screen preferences</h3>
          <p className="lead">
            Medications, symptoms, movement, or speech can appear near the top
            of your Home screen. Your next medication dose always stays first.
          </p>
        </Priorities>
      </div>
    </section>
  );
}
