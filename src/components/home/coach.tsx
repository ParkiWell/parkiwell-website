import Link from "next/link";
import { Art } from "@/components/art";
import { CoachDemo } from "@/components/coach-demo";
import { pictures } from "@/lib/pictures";

export function Coach() {
  return (
    <section
      id="motion-coach"
      data-scope="night"
      className="night coach"
      aria-labelledby="coach-title"
    >
      <div className="coach__sky" aria-hidden="true">
        <Art picture={pictures.night} alt="" sizes="100vw" />
      </div>
      <div className="wrap coach__top">
        <div className="coach__intro">
          <h2 id="coach-title" className="title-large">
            Motion Coach
          </h2>
          <p className="lead">
            Follow an exercise in front of your phone. Motion Coach tracks how
            you move, counts each repetition, and gives you feedback while you
            exercise.
          </p>
          <p>
            Video is processed on your phone and is never uploaded. The
            recording of an exercise is deleted when you close its report.
          </p>
          <Link href="/features/motion-coach" prefetch={false} className="link">
            <span>How Motion Coach works</span>
          </Link>
        </div>
        <CoachDemo />
      </div>

      <div className="wrap coach__pair">
        <div className="coach__note coach__note--during">
          <h3 className="heading">While you move</h3>
          <p>
            A ring fills as you reach the guide’s range. If you could go
            farther, a picture shows you where, and only if it’s comfortable.
          </p>
        </div>
        <Art
          picture={pictures["coach-phones"]}
          alt="Two phones. One shows Motion Coach during an exercise, with a picture and the words: Reach a little farther, only if comfortable. The other shows session results for a forward reach."
          sizes="(min-width: 60rem) 52rem, 118vw"
          className="coach__phones"
        />
        <div className="coach__note coach__note--after">
          <h3 className="heading">When you finish</h3>
          <p>
            The report compares your range, pace, and smoothness with a
            reference movement and can suggest one thing to focus on. The match
            score describes how close the movement was. It isn’t a measure of
            your health.
          </p>
        </div>
      </div>

      <div className="wrap">
        <ul className="coach__facts">
          <li>Seated and standing exercises</li>
          <li>Routines that combine several exercises</li>
          <li>A tutorial with an instructor</li>
          <li>Practice without the camera</li>
        </ul>
      </div>
    </section>
  );
}
