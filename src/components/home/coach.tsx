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
          <span className="whole">Real-time</span> feedback with Motion Coach
        </h2>
        <p className="lead">
          Motion Coach uses your phone’s camera to count repetitions and provide
          feedback as you exercise. When you finish an exercise, you can watch
          your movements alongside the demonstration and compare your range of
          motion with earlier sessions.
        </p>
      </CoachDemo>
    </CoachRoom>
  );
}
