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
            <p>
              Your phone processes the camera images, and ParkiWell never
              uploads them.
            </p>
            <Link href={features.coach.path} prefetch={false} className="link">
              <span>{features.coach.link}</span>
            </Link>
          </>
        }
      >
        <h2 id="coach-title" className="title">
          Get feedback while you exercise with Motion Coach
        </h2>
        <p className="lead">
          Unlike a prerecorded exercise video, Motion Coach can give feedback
          based on your own movements. It uses your phone’s camera to count
          repetitions and suggest small adjustments. When you finish, you can
          look through a report of how you moved.
        </p>
      </CoachDemo>
    </CoachRoom>
  );
}
