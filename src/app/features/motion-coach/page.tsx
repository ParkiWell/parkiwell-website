import { CoachRoom } from "@/components/coach-room";
import { Crop } from "@/components/crop";
import { FeatureIntro, Related } from "@/components/feature-parts";
import { Signup } from "@/components/signup";
import { features } from "@/content/features";
import { pageMetadata } from "@/lib/metadata";
import { pictures } from "@/lib/pictures";

export const metadata = pageMetadata(features.coach);

const steps = [
  {
    title: "Choose an exercise",
    text: "Pick a seated or standing exercise. Motion Coach checks that the camera can see you before you begin.",
  },
  {
    title: "Follow the guide",
    text: "A ring fills as you reach the guide’s range, and a repetition counts when you return to the start.",
  },
  {
    title: "Review your report",
    text: "See how the exercise went, or go on to another one.",
  },
];

export default function MotionCoachPage() {
  return (
    <article>
      <CoachRoom isTop labelledBy="feature-title" heading="h2">
        <FeatureIntro
          feature="coach"
          heading={
            <>
              Exercise with{" "}
              <span className="whitespace-nowrap">real-time</span> movement
              feedback.
            </>
          }
        >
          Position your phone so the camera can see you, then follow the guide on
          screen. Motion Coach counts your repetitions and offers short
          suggestions as you move.
        </FeatureIntro>
      </CoachRoom>

      <section className="band">
        <div className="wrap split">
          <h2 className="title">Before you begin</h2>
          <div className="prose">
            <p>
              Ask your doctor or physical therapist which exercises suit you,
              especially if you have fallen, experience freezing of gait, become
              dizzy, or have a heart, bone, or joint condition.
            </p>
            <p>
              Practice in a clear, well-lit space with a stable chair or
              support, and have someone with you if you might fall. Stop if you
              feel pain, dizziness, chest discomfort, or shortness of breath.
            </p>
          </div>
        </div>
      </section>

      <section className="passage">
        <div className="wrap">
          <h2 className="title">How a session works</h2>
          <ol className="columns">
            {steps.map(({ title, text }) => (
              <li key={title}>
                <h3 className="heading">{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <p className="aside">
            A short tutorial with an instructor covers the basics. You can do
            every exercise without the camera too. Motion Coach won’t count
            repetitions then, but the session still goes in your practice
            history when you mark it as complete.
          </p>
        </div>
      </section>

      <section className="passage">
        <div className="wrap split split--picture">
          <div className="prose">
            <h2 className="title">Feedback while you move</h2>
            <p>
              Prompts are one or two large words, such as “Higher” or “Slower”,
              so you can read them from a few steps away. They’re also spoken
              aloud, and you can turn the voice off.
            </p>
            <p>
              Follow a suggestion only if it’s comfortable. If you pause after a suggestion about your position, a picture compares it with the guide’s.
            </p>
          </div>
          <Crop
            picture={pictures.prompt}
            alt="The lower half of the exercise screen. A large prompt reads “Higher”, with “Raise your arms a little higher” and “Only if comfortable” below it."
          />
        </div>
      </section>

      <section className="passage">
        <div className="wrap split split--picture split--turned">
          <div className="prose">
            <h2 className="title">Review your session</h2>
            <p>
              The report for an exercise starts with your repetitions and time.
              It compares your range of motion, pace, and smoothness with a
              reference movement, and it may suggest one thing to focus on next
              time. Your recording plays beside the reference, which is an instructor’s video or a moving figure.
            </p>
            <p>
              The movement match score shows how closely your movement matched
              the reference. It isn’t a measure of health, a clinical
              assessment, or physical therapy. Most exercises don’t have a score, because their reference movement is an estimate.
            </p>
          </div>
          <Crop
            picture={pictures.comparison}
            alt="The video comparison in a report. The recording and the reference video are side by side, above a timeline of three repetitions and controls to play them."
          />
        </div>
      </section>

      <section className="passage">
        <div className="wrap">
          <h2 className="title">Video, results, and AI summaries</h2>
          <div className="pairs">
            <div>
              <h3 className="heading">Your video and results</h3>
              <p>
                Camera images and body positions are processed on your phone and
                then discarded. A single exercise is recorded on your phone for
                its report. ParkiWell deletes the recording when you close the
                report, so save a copy first if you want to keep it.
              </p>
              <p>
                The body tracking software is Google MediaPipe. It sends Google
                technical data about its use, and never your images, video, or
                body positions. Motion Coach asks for your agreement before you use it for the first time.
              </p>
              <p>
                Your results, such as scores and joint angles, are stored on your
                phone. If you have an account, they’re also backed up unless you
                turn that off.
              </p>
            </div>
            <div>
              <h3 className="heading">Exercises and routines</h3>
              <p>
                Do one exercise at a time, or choose a routine that combines
                several with rests in between. Routines take about 3 to 5
                minutes. They end with results for each exercise and have no
                video comparison, because ParkiWell doesn’t record them.
              </p>
            </div>
            <div>
              <h3 className="heading">Optional AI summaries</h3>
              <p>
                If you have an account, you can turn on short AI summaries of
                your routines. They’re off until you allow them. ParkiWell then
                sends the AI company Anthropic your scores, the number of
                exercises and repetitions, your previous score for the same
                routine, and the fact that ParkiWell is for people with
                Parkinson’s. Your name, images, and video aren’t sent. AI can
                make mistakes, and a summary isn’t medical advice.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Related
        items={[
          {
            feature: "practice",
            reason: "Follow movement and speech videos without the camera.",
          },
          {
            feature: "symptoms",
            reason: "Keep a record of how you feel from day to day.",
          },
        ]}
      />
      <Signup />
    </article>
  );
}
