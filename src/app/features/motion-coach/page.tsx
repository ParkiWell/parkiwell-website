import Link from "next/link";
import { CoachDemo } from "@/components/coach-demo";
import { CoachRoom } from "@/components/coach-room";
import { Crop } from "@/components/crop";
import { Facts } from "@/components/facts";
import { FeatureIntro, Related } from "@/components/feature-parts";
import {
  Bars,
  Body,
  Camera,
  Cloud,
  Film,
  Page,
  Similar,
  Voice,
} from "@/components/icons";
import { Signup } from "@/components/signup";
import { features } from "@/content/features";
import { pageMetadata } from "@/lib/metadata";
import { pictures } from "@/lib/pictures";

export const metadata = pageMetadata(features.coach);

const setup = [
  {
    title: "Choose an exercise",
    text: "Pick a seated or standing one. A short tutorial with an instructor covers the basics.",
  },
  {
    title: "Place your phone",
    text: "Stand it upright in a well-lit room. Motion Coach checks that the camera can see you.",
  },
  {
    title: "Start when you’re ready",
    text: "Move along with the guide, stop when you like, and look through your report.",
  },
];

/** What Motion Coach says about a movement, and what it can’t say. */
const feedback = [
  {
    icon: Voice,
    name: "Short suggestions while you move",
    text: "You see one or two large words, such as “Higher”. A voice can say more.",
  },
  {
    icon: Page,
    name: "A comparison in your report",
    text: "It covers range, pace, and smoothness, with one thing to focus on at most.",
  },
  {
    icon: Camera,
    name: "Repetitions that the camera can’t see clearly",
    text: "They still count, and the report says that they couldn’t be measured.",
  },
  {
    icon: Similar,
    name: "A match score for some exercises",
    text: "It compares you with the reference. It isn’t a measure of your health.",
  },
] as const;

const safety = [
  {
    title: "Ask first",
    text: "Ask your doctor or physical therapist which exercises suit you, especially if you have fallen, experience freezing of gait, become dizzy, or have a heart, bone, or joint condition.",
  },
  {
    title: "Make some room",
    text: "Practice in a clear, well-lit space with a stable chair or support. Have someone with you if you might fall.",
  },
  {
    title: "Know when to stop",
    text: "Stop if you feel pain, dizziness, chest discomfort, or shortness of breath.",
  },
];

/** What happens to everything that an exercise creates. */
const data = [
  {
    icon: Camera,
    name: "Camera images are never uploaded",
    text: "Motion Coach processes them on your device, then discards them.",
  },
  {
    icon: Film,
    name: "Recordings are only for your report",
    text: "A recording is deleted when you close the report. You can save a copy first.",
  },
  {
    icon: Body,
    name: "Google MediaPipe runs on your device",
    text: "It finds your body position and sends Google only technical data.",
  },
  {
    icon: Bars,
    name: "Results are stored on your device",
    text: "If you have an account, they’re also backed up unless you turn that off.",
  },
  {
    icon: Cloud,
    name: "AI summaries of routines are off until you turn them on",
    text: "Anthropic then receives scores and counts, but not your name or video.",
  },
] as const;

export default function MotionCoachPage() {
  return (
    <article>
      <CoachRoom isTop labelledBy="feature-title">
        <CoachDemo
          foot={<p>Camera footage stays on your device unless you share it.</p>}
        >
          <FeatureIntro feature="coach" heading="See how you move.">
            Stand your phone where the camera can see you, and follow the guide.
            Motion Coach counts your repetitions, suggests small adjustments,
            and shows you afterward how the exercise went.
          </FeatureIntro>
        </CoachDemo>
      </CoachRoom>

      <section className="passage">
        <div className="wrap">
          <h2 className="title">Set up your first exercise</h2>
          <ol className="columns">
            {setup.map(({ title, text }) => (
              <li key={title}>
                <h3 className="heading">{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <p className="aside">
            You can also do any single exercise without the camera. Motion Coach
            won’t count repetitions then, but you can mark the exercise as
            complete to keep it in your practice history.
          </p>
        </div>
      </section>

      <section className="passage">
        <div className="wrap split">
          <div>
            <h2 className="title">
              What Motion <br />
              Coach tells you
            </h2>
            <p className="lead">
              Follow a suggestion only if it’s comfortable. Motion Coach
              isn’t a clinical assessment and doesn’t replace physical therapy.
            </p>
          </div>
          <Facts items={feedback} />
        </div>
      </section>

      <section className="passage">
        <div className="wrap split split--picture">
          <div className="prose">
            <h2 className="title">One exercise or a routine</h2>
            <h3 className="heading">A single exercise</h3>
            <p>
              Your phone records it, so the full report can show your movement
              beside the reference.
            </p>
            <h3 className="heading">A routine</h3>
            <p>
              Do several exercises with rests in between, in about 3 to 5
              minutes. A routine needs the camera but isn’t recorded, so you get
              results for each exercise without a video.
            </p>
            <Link
              href={features.practice.path}
              prefetch={false}
              className="link"
            >
              <span>{features.practice.link}</span>
            </Link>
          </div>
          <Crop
            picture={pictures.routines}
            alt="Four routines: Seated foundation and Seated mobility, about 5 minutes each and seated, and Full body, about 4 minutes, and Supported standing, about 3 minutes, which include standing."
          />
        </div>
      </section>

      <section id="before-you-begin" className="band">
        <div className="wrap">
          <h2 className="title">Before you begin</h2>
          <ul className="columns">
            {safety.map(({ title, text }) => (
              <li key={title}>
                <h3 className="heading">{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="camera" className="passage">
        <div className="wrap split">
          <div>
            <h2 className="title">Your camera and your results</h2>
            <p className="lead">
              Motion Coach asks for your agreement before it uses the camera.
            </p>
            <Link href="/privacy" className="link">
              <span>Read the Privacy Policy</span>
            </Link>
          </div>
          <Facts items={data} />
        </div>
      </section>

      <Related
        feature="practice"
        reason="See how exercises and routines differ from guided videos."
        help={{
          id: "not-detected",
          question: "What to do if Motion Coach can’t detect you",
        }}
      />
      <Signup />
    </article>
  );
}
