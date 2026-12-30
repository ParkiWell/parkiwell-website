import Link from "next/link";
import { Cloth } from "@/components/cloth";
import { CoachStage } from "@/components/coach-stage";
import { pictures } from "@/lib/pictures";

export function Coach() {
  return (
    <section
      id="motion-coach"
      data-scope="sky"
      className="sky coach"
      aria-labelledby="coach-title"
    >
      <div className="coach__sky" aria-hidden="true">
        <Cloth
          picture={pictures["coach-cloth"]}
          sizes="(min-aspect-ratio: 16/10) 100vw, 160vh"
          align={[1, 0.3]}
        />
      </div>
      <div className="wrap">
        <CoachStage heading="h3">
          <h2 id="coach-title" className="title-large">
            Motion Coach
          </h2>
          <p className="lead">
            Follow an exercise in front of your phone. Motion Coach tracks how
            you move, counts each repetition, and gives you feedback while you
            exercise. Video is processed on your phone and is never uploaded.
          </p>
          <Link href="/features/motion-coach" prefetch={false} className="link">
            <span>How Motion Coach works</span>
          </Link>
        </CoachStage>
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
