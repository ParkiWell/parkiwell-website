import Link from "next/link";
import { CoachDemo } from "@/components/coach-demo";
import { CoachRoom } from "@/components/coach-room";
import { features } from "@/content/features";

export function Coach() {
  return (
    <CoachRoom id="motion-coach" labelledBy="coach-title">
      <CoachDemo
        foot={
          <>
            <p>Camera footage stays on your device unless you share it.</p>
            <Link href={features.coach.path} prefetch={false} className="link">
              <span>{features.coach.link}</span>
            </Link>
          </>
        }
      >
        <h2 id="coach-title" className="title">
          <span className="coach__name">Motion Coach</span> Feedback as you move.
          Insight when you finish.
        </h2>
        <p className="lead">
          Motion Coach follows your movements through your phone’s camera, counts
          repetitions, and offers guidance in real time. Review your session
          afterward to see how you moved.
        </p>
      </CoachDemo>
    </CoachRoom>
  );
}
