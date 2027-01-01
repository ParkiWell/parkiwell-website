import Link from "next/link";
import { CoachDemo } from "@/components/coach-demo";
import { CoachRoom } from "@/components/coach-room";
import { Crop } from "@/components/crop";
import { Facts } from "@/components/facts";
import { FeatureIntro } from "@/components/feature-parts";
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
import { SectionLink } from "@/components/section-link";
import { Signup } from "@/components/signup";
import { features } from "@/content/features";
import { pageMetadata } from "@/lib/metadata";
import { pictures } from "@/lib/pictures";

export const metadata = pageMetadata(features.coach);

/** What Motion Coach says about a movement, and what it can’t say. */
const feedback = [
  {
    icon: Voice,
    name: "Suggestions during the exercise",
    text: "Suggestions appear on the screen and are spoken aloud, for example “Raise your arms a little higher, if comfortable.” You can turn the voice off.",
  },
  {
    icon: Page,
    name: "Exercise report",
    text: "The report compares your range of motion and the length of each repetition with the demonstration, and shows how consistent they were.",
  },
  {
    icon: Similar,
    name: "Match score",
    text: "Five exercises have a match score from 0 to 100, which shows how closely your movement followed the demonstration. It isn’t a measure of your health.",
  },
  {
    icon: Camera,
    name: "Repetitions without measurements",
    text: "Sometimes the camera can’t see a repetition well enough to measure it. The repetition still counts toward your total, and the report shows which ones couldn’t be measured.",
  },
] as const;

const setup = [
  {
    title: "Choose an exercise",
    text: "Most of the exercises can be done in a chair. Before your first one, Motion Coach offers a short tutorial that you can follow or skip.",
  },
  {
    title: "Position your phone",
    text: "Stand it upright about 8 feet (2.5 meters) away in a well-lit room. An outline on the screen shows where you should appear.",
  },
  {
    title: "Raise one hand to start",
    text: "You can also select Start. A five-second countdown gives you time to get ready, and you can pause or finish at any point.",
  },
];

const safety = [
  {
    title: "Talk with your care team",
    text: "Ask your doctor or physical therapist which exercises are suitable for you, especially if you have fallen, experience freezing of gait, become dizzy, or have a heart, bone, or joint condition.",
  },
  {
    title: "Prepare your space",
    text: "Practice in a clear, well-lit area with a stable chair or support. If you might fall, have someone with you.",
  },
  {
    title: "Know when to stop",
    text: "Stop if you feel pain, dizziness, chest discomfort, or shortness of breath. Follow a suggestion only if it’s comfortable.",
  },
];

/** What happens to everything that an exercise creates. */
const data = [
  {
    icon: Camera,
    name: "Camera images",
    text: "Motion Coach processes camera images on your device and then discards them. ParkiWell never uploads them.",
  },
  {
    icon: Film,
    name: "Recordings of single exercises",
    text: "Recordings stay on your device and are deleted when you close the report. You can save a copy first.",
  },
  {
    icon: Bars,
    name: "Exercise results",
    text: "Your results are stored on your device. If you have an account, they’re also backed up online unless you turn that off.",
  },
  {
    icon: Body,
    name: "Google MediaPipe",
    text: "This software estimates the position of your body on your device. It sends Google technical information, but no images or body positions.",
  },
  {
    icon: Cloud,
    name: "AI summaries of routines",
    text: "AI summaries are off by default. If you turn them on, Anthropic receives your scores and repetition counts, and the fact that ParkiWell is for people with Parkinson’s.",
  },
] as const;

export default function MotionCoachPage() {
  return (
    <article>
      <CoachRoom isTop labelledBy="feature-title">
        <CoachDemo
          foot={
            <p>
              Your phone processes the camera images, and ParkiWell never
              uploads them.
            </p>
          }
        >
          <FeatureIntro
            feature="coach"
            heading={
              <>
                Exercise with <span className="whole">real-time</span> feedback
              </>
            }
          >
            Motion Coach uses your phone’s camera to track your movements, count
            repetitions, and suggest adjustments while you exercise. Afterward,
            you can review your range of motion and pace.
          </FeatureIntro>
        </CoachDemo>
      </CoachRoom>

      <section className="passage">
        <div className="wrap split">
          <div>
            <h2 className="title">Feedback based on your own movement</h2>
            <p className="lead">
              Motion Coach estimates the position of your body in each camera
              image. It uses these positions to detect when you complete a
              repetition and to measure how far you move.
            </p>
          </div>
          <Facts items={feedback} />
        </div>
      </section>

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
          <SectionLink href="/support#not-detected" className="link">
            <span>What to do if Motion Coach can’t detect you</span>
          </SectionLink>
        </div>
      </section>

      <section className="passage">
        <div className="wrap split split--picture">
          <div className="prose">
            <h2 className="title">Single exercises and routines</h2>
            <h3 className="heading">Single exercises</h3>
            <p>
              After a camera-guided exercise, you can review your recording
              alongside the demonstration. You can also practice without the
              camera by following the demonstration and written instructions,
              but Motion Coach won’t count or compare your repetitions.
              Marching, side leg raises, and standing heel raises are only
              available this way.
            </p>
            <h3 className="heading">Routines</h3>
            <p>
              A routine combines two to five exercises and takes about 3 to 5
              minutes, or longer if you’d like more rest in between. Routines
              need the camera but aren’t recorded, so the results don’t include
              a video.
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
            alt="Four routines. Seated basics and Seated mobility take about 5 minutes. Full body and Supported standing take about 3 minutes and include standing."
          />
        </div>
      </section>

      <section id="before-you-begin" className="band">
        <div className="wrap">
          <h2 className="title">Exercise safely</h2>
          <ul className="columns">
            {safety.map(({ title, text }) => (
              <li key={title}>
                <h3 className="heading">{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
          <p className="aside">
            Motion Coach isn’t a clinical assessment, and it can’t tell whether
            an exercise is safe or suitable for you. It doesn’t replace physical
            therapy.
          </p>
        </div>
      </section>

      <section id="camera" className="passage">
        <div className="wrap split">
          <div>
            <h2 className="title">Your camera and exercise results</h2>
            <p className="lead">
              Motion Coach asks for your consent before it uses the camera for
              the first time. You can withdraw it later in Profile.
            </p>
            <Link href="/privacy" className="link">
              <span>Read the Privacy Policy</span>
            </Link>
          </div>
          <Facts items={data} />
        </div>
      </section>

      <Signup />
    </article>
  );
}
