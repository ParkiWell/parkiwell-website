import Link from "next/link";
import { CoachRoom } from "@/components/coach-room";

export function Coach() {
  return (
    <CoachRoom id="motion-coach" labelledBy="coach-title" heading="h3">
      <h2 id="coach-title" className="title">
        <span className="coach__name">Motion Coach</span> Guided exercise, with
        feedback as you move.
      </h2>
      <p className="lead">
        Motion Coach uses your phone’s camera to count repetitions and give you
        feedback while you exercise. Camera images are processed on your phone
        and never uploaded.
      </p>
      <Link href="/features/motion-coach" prefetch={false} className="link">
        <span>How Motion Coach works</span>
      </Link>
    </CoachRoom>
  );
}
